import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseAdmin, hasServiceRoleKey } from '@/lib/supabase/admin';
import { isSuperAdminEmail, RESTRICTED_NON_ADMIN_EMAILS } from '@/lib/constants/auth';

async function checkPresidentOrAdmin(supabase: any, user: any): Promise<boolean> {
  const email = user.email?.toLowerCase().trim() || '';
  if (RESTRICTED_NON_ADMIN_EMAILS.some((r) => r.toLowerCase() === email)) {
    return false;
  }
  if (isSuperAdminEmail(email)) return true;

  const [{ data: roleRecords }, { data: posRecords }] = await Promise.all([
    supabase.from('user_roles').select('roles(key)').eq('user_id', user.id),
    supabase.from('user_bureau_positions').select('bureau_positions(key)').eq('user_id', user.id),
  ]);

  const isDbAdmin = roleRecords?.some((r: any) => r.roles?.key === 'admin') || false;
  const isPresident = posRecords?.some((p: any) => p.bureau_positions?.key === 'president') || false;
  return isDbAdmin || isPresident;
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const authorized = await checkPresidentOrAdmin(supabase, user);
    if (!authorized) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Administrators and the Club President can add assistant roles.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      mode = 'assistant',
      parentPositionKey,
      displayName,
      description,
      customPermissions,
    } = body || {};

    if (!displayName?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Role title is required.' },
        { status: 400 }
      );
    }

    let db: any = supabase;
    if (hasServiceRoleKey()) {
      try {
        db = getSupabaseAdmin();
      } catch {
        db = supabase;
      }
    }

    const { data: existingPositions } = await db
      .from('bureau_positions')
      .select('key, order_index')
      .order('order_index', { ascending: false });

    const existingKeys = new Set((existingPositions || []).map((p: any) => p.key));
    const maxOrder = existingPositions?.[0]?.order_index || 13;

    if (mode === 'custom') {
      const cleanPerms = Array.isArray(customPermissions)
        ? customPermissions.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        : [];
      if (cleanPerms.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Please select at least one permission for this custom role.' },
          { status: 400 }
        );
      }

      const baseSlug = displayName
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 32) || 'role';

      let newKey = `custom_${baseSlug}`;
      let counter = 2;
      while (existingKeys.has(newKey)) {
        newKey = `custom_${baseSlug}_${counter}`;
        counter++;
      }

      const { data: created, error: insertErr } = await db
        .from('bureau_positions')
        .insert({
          key: newKey,
          display_name: displayName.trim(),
          description:
            description?.trim() ||
            `Custom Bureau role with tailored permissions (${cleanPerms.join(', ')}).`,
          parent_position_key: null,
          is_custom: true,
          custom_permissions: cleanPerms,
          order_index: maxOrder + 1,
        })
        .select()
        .single();

      if (insertErr) {
        return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, position: created });
    }

    // Default mode: 'assistant'
    if (!parentPositionKey) {
      return NextResponse.json(
        { success: false, error: 'Parent bureau role is required for an assistant role.' },
        { status: 400 }
      );
    }

    // Verify parent position exists
    const { data: parentPos } = await db
      .from('bureau_positions')
      .select('key, display_name, order_index')
      .eq('key', parentPositionKey)
      .maybeSingle();

    if (!parentPos) {
      return NextResponse.json({ success: false, error: 'Parent bureau role not found.' }, { status: 404 });
    }

    let newKey = `assistant_${parentPositionKey}`;
    let counter = 2;
    while (existingKeys.has(newKey)) {
      newKey = `assistant_${parentPositionKey}_${counter}`;
      counter++;
    }

    const { data: created, error: insertErr } = await db
      .from('bureau_positions')
      .insert({
        key: newKey,
        display_name: displayName.trim(),
        description:
          description?.trim() ||
          `Assistant to ${parentPos.display_name} — inherits full role workspace and permissions.`,
        parent_position_key: parentPositionKey,
        is_custom: true,
        custom_permissions: null,
        order_index: maxOrder + 1,
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, position: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Failed to create assistant role' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const authorized = await checkPresidentOrAdmin(supabase, user);
    if (!authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const positionKey = searchParams.get('positionKey');
    const confirmName = searchParams.get('confirmName') || '';

    if (!positionKey) {
      return NextResponse.json({ success: false, error: 'Position key is required.' }, { status: 400 });
    }

    if (positionKey === 'president') {
      return NextResponse.json(
        { success: false, error: 'The Club President position is protected and cannot be deleted.' },
        { status: 400 }
      );
    }

    let db: any = supabase;
    if (hasServiceRoleKey()) {
      try {
        db = getSupabaseAdmin();
      } catch {
        db = supabase;
      }
    }

    const { data: existingPos } = await db
      .from('bureau_positions')
      .select('id, key, display_name')
      .eq('key', positionKey)
      .maybeSingle();

    if (!existingPos) {
      return NextResponse.json({ success: false, error: 'Bureau role not found.' }, { status: 404 });
    }

    if (confirmName.trim().toLowerCase() !== String(existingPos.display_name || '').trim().toLowerCase()) {
      return NextResponse.json(
        { success: false, error: `Confirmation mismatch. Please type "${existingPos.display_name}" exactly.` },
        { status: 400 }
      );
    }

    // Unassign any officers holding this position before deleting it
    await db.from('user_bureau_positions').delete().eq('position_id', existingPos.id);

    const { error } = await db
      .from('bureau_positions')
      .delete()
      .eq('id', existingPos.id);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, deletedKey: positionKey });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Failed to delete assistant role' }, { status: 500 });
  }
}
