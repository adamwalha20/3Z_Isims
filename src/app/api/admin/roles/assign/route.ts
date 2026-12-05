import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseAdmin, hasServiceRoleKey } from '@/lib/supabase/admin';
import { isSuperAdminEmail, RESTRICTED_NON_ADMIN_EMAILS } from '@/lib/constants/auth';

function isUuid(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Authentication required' }, { status: 401 });
    }

    const callerEmail = user.email?.toLowerCase().trim() || '';

    // mahdihelmin@gmail.com is strictly excluded from administrative privileges
    if (RESTRICTED_NON_ADMIN_EMAILS.some((r) => r.toLowerCase() === callerEmail)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: This account does not have administrative privileges.' },
        { status: 403 }
      );
    }

    // Check if caller is superadmin, admin role, or Club President
    const isSuperAdmin = isSuperAdminEmail(callerEmail);
    let isDbAdmin = false;
    let isPresident = false;

    if (!isSuperAdmin) {
      const [{ data: roleRecords }, { data: posRecords }] = await Promise.all([
        supabase.from('user_roles').select('roles(key)').eq('user_id', user.id),
        supabase.from('user_bureau_positions').select('bureau_positions(key)').eq('user_id', user.id),
      ]);
      isDbAdmin = roleRecords?.some((r: any) => r.roles?.key === 'admin') || false;
      isPresident = posRecords?.some((p: any) => p.bureau_positions?.key === 'president') || false;
    }

    if (!isSuperAdmin && !isDbAdmin && !isPresident) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only club administrators and the President can assign bureau mandates.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { positionKey, targetUserId, memberName } = body;

    if (!positionKey) {
      return NextResponse.json({ success: false, error: 'Position key is required' }, { status: 400 });
    }

    // Determine database client: use service-role admin client if configured, otherwise authenticated session client
    let db = supabase;
    if (hasServiceRoleKey()) {
      try {
        const adminClient = getSupabaseAdmin();
        if (adminClient) {
          db = adminClient as any;
        }
      } catch (err) {
        console.warn('Could not initialize service-role admin client, using authenticated session:', err);
      }
    }

    // 1. Fetch bureau position
    const { data: pos, error: posErr } = await db
      .from('bureau_positions')
      .select('id, key, display_name')
      .eq('key', positionKey)
      .single();

    if (posErr || !pos) {
      return NextResponse.json(
        { success: false, error: posErr?.message || 'Bureau position not found' },
        { status: 404 }
      );
    }

    // 2. Capture previous assignment for undo and audit trail
    const { data: prevAssign } = await db
      .from('user_bureau_positions')
      .select('user_id, profiles!user_bureau_positions_user_id_fkey(full_name)')
      .eq('position_id', pos.id)
      .maybeSingle();

    const prevUserId = prevAssign?.user_id || null;
    const prevMemberName = (prevAssign as any)?.profiles?.full_name || 'Unassigned';

    // 3. Clear previous occupant
    const { error: delErr } = await db
      .from('user_bureau_positions')
      .delete()
      .eq('position_id', pos.id);

    if (delErr) {
      console.error('Error clearing previous bureau assignment:', delErr);
      return NextResponse.json({ success: false, error: delErr.message }, { status: 500 });
    }

    const isAssigningNewMember = targetUserId && targetUserId !== 'unassigned' && isUuid(targetUserId);

    if (isAssigningNewMember) {
      // 4. Insert new assignment
      const { error: insErr } = await db
        .from('user_bureau_positions')
        .insert({
          position_id: pos.id,
          user_id: targetUserId,
          assigned_by: user.id,
        });

      if (insErr) {
        console.error('Error inserting new bureau assignment:', insErr);
        return NextResponse.json({ success: false, error: insErr.message }, { status: 500 });
      }

      // 5. Promote newly assigned officer to 'bureau' role (preserving 'admin' if they are an admin)
      const [{ data: allRoles }, { data: targetProfile }, { data: targetCurrentRoles }] = await Promise.all([
        db.from('roles').select('id, key'),
        db.from('profiles').select('email').eq('id', targetUserId).maybeSingle(),
        db.from('user_roles').select('role_id, roles(key)').eq('user_id', targetUserId),
      ]);

      const bureauRole = (allRoles || []).find((r: any) => r.key === 'bureau');
      const targetIsAdmin =
        isSuperAdminEmail(targetProfile?.email) ||
        (targetCurrentRoles || []).some((r: any) => r.roles?.key === 'admin');

      if (bureauRole && !targetIsAdmin) {
        await db.from('user_roles').delete().eq('user_id', targetUserId);
        await db.from('user_roles').insert({
          user_id: targetUserId,
          role_id: bureauRole.id,
        });
      }
    }

    // 5b. If a previous officer was reassigned/vacated and holds no other bureau positions, downgrade them back to 'member'
    if (prevUserId && prevUserId !== targetUserId) {
      const [{ data: remainingPositions }, { data: prevProfile }, { data: prevRoles }, { data: memberRole }] =
        await Promise.all([
          db.from('user_bureau_positions').select('id').eq('user_id', prevUserId),
          db.from('profiles').select('email').eq('id', prevUserId).maybeSingle(),
          db.from('user_roles').select('role_id, roles(key)').eq('user_id', prevUserId),
          db.from('roles').select('id').eq('key', 'member').maybeSingle(),
        ]);

      const prevIsAdmin =
        isSuperAdminEmail(prevProfile?.email) ||
        (prevRoles || []).some((r: any) => r.roles?.key === 'admin');

      if ((!remainingPositions || remainingPositions.length === 0) && !prevIsAdmin && memberRole) {
        await db.from('user_roles').delete().eq('user_id', prevUserId);
        await db.from('user_roles').insert({
          user_id: prevUserId,
          role_id: memberRole.id,
        });
      }
    }

    // 6. Record in audit_logs with reversible states
    const finalMemberName = isAssigningNewMember ? (memberName || 'Member') : 'Unassigned';
    await db.from('audit_logs').insert({
      action: 'ASSIGN_BUREAU_POSITION',
      actor_id: user.id,
      entity_type: 'bureau_position',
      entity_id: pos.id,
      details: isAssigningNewMember
        ? `Assigned ${finalMemberName} to ${pos.display_name}`
        : `Vacated position ${pos.display_name}`,
      previous_state: {
        position_id: pos.id,
        position_key: pos.key,
        position_name: pos.display_name,
        user_id: prevUserId,
        member_name: prevMemberName,
      },
      new_state: {
        position_id: pos.id,
        position_key: pos.key,
        position_name: pos.display_name,
        user_id: isAssigningNewMember ? targetUserId : null,
        member_name: finalMemberName,
      },
      can_undo: true,
      is_undone: false,
    });

    return NextResponse.json({
      success: true,
      message: isAssigningNewMember
        ? `Successfully assigned ${finalMemberName} to ${pos.display_name}`
        : `Position ${pos.display_name} vacated.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
