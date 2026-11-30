import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseQRPayload, verifyCredentialSecret, hashTokenSecret } from '@/lib/attendance/qr-security';
import { formatTunisTime } from '@/lib/email/timezone-utils';
import { isSuperAdminEmail, isScannerAuthorizedPosition } from '@/lib/constants/auth';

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

    // Strict Authorization: Only President, Vice President, Secretary General, and Administrator can operate scanner
    const isSuperAdmin = isSuperAdminEmail(user.email);

    // 1. Check if user has admin role
    const { data: roleRecords } = await supabase
      .from('user_roles')
      .select('roles(key)')
      .eq('user_id', user.id);
    const isAdmin = isSuperAdmin || roleRecords?.some((r: any) => r.roles?.key === 'admin');

    // 2. Check functional bureau positions (President, Vice President, Secretary General)
    const { data: userPosData } = await supabase
      .from('user_bureau_positions')
      .select('bureau_positions(key)')
      .eq('user_id', user.id);

    const positions: string[] = (userPosData || [])
      .map((p: any) => p.bureau_positions?.key?.toLowerCase())
      .filter(Boolean);

    const hasAuthorizedPosition = positions.some(isScannerAuthorizedPosition);

    if (!isAdmin && !hasAuthorizedPosition) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized: The attendance scanner is strictly restricted to the President, Vice President, Secretary General, and Club Administrator.',
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { qrPayload, sessionId, manualMemberId } = body;

    // 0. Guest QR Ticket Check-In (3Z_GUEST:3Z-GUEST-XXXXXX)
    if (typeof qrPayload === 'string' && qrPayload.trim().startsWith('3Z_GUEST:')) {
      const ticketCode = qrPayload.trim().replace(/^3Z_GUEST:/, '').trim();
      const { data: guestTicket, error: guestErr } = await supabase
        .from('event_guest_tickets')
        .select('*')
        .eq('ticket_code', ticketCode)
        .single();

      if (guestErr || !guestTicket) {
        return NextResponse.json(
          { success: false, error: 'Guest QR ticket not found or invalid.' },
          { status: 404 }
        );
      }

      if (guestTicket.checked_in) {
        return NextResponse.json({
          success: false,
          alreadyRegistered: true,
          message: `Guest already checked in at ${formatTunisTime(guestTicket.checked_in_at || new Date().toISOString())}`,
          member: {
            id: guestTicket.id,
            name: guestTicket.guest_name,
            position: `Guest Ticket · ${guestTicket.guest_institution || 'ISIMS'}`,
            avatar: null,
          },
          session: {
            id: guestTicket.event_id,
            title: guestTicket.event_title,
          },
          attendance: {
            checkedInAt: guestTicket.checked_in_at,
            arrivalTimeFormatted: formatTunisTime(guestTicket.checked_in_at || new Date().toISOString()),
            status: 'present',
            xpAwarded: 0,
          },
        });
      }

      const nowIso = new Date().toISOString();
      const { error: updateErr } = await supabase
        .from('event_guest_tickets')
        .update({
          checked_in: true,
          checked_in_at: nowIso,
          checked_in_by: user.id,
        })
        .eq('id', guestTicket.id);

      if (updateErr) {
        return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        alreadyRegistered: false,
        member: {
          id: guestTicket.id,
          name: guestTicket.guest_name,
          position: `Guest Ticket · ${guestTicket.guest_institution || 'ISIMS'}`,
          avatar: null,
        },
        session: {
          id: guestTicket.event_id,
          title: guestTicket.event_title,
        },
        attendance: {
          checkedInAt: nowIso,
          arrivalTimeFormatted: formatTunisTime(nowIso),
          status: 'present',
          xpAwarded: 0,
        },
      });
    }

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Session ID is required' }, { status: 400 });
    }

    // 1. Fetch Session
    const { data: session, error: sessError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessError || !session) {
      return NextResponse.json({ success: false, error: 'Physical session not found' }, { status: 404 });
    }

    if (session.attendance_status !== 'open') {
      return NextResponse.json({
        success: false,
        error: `Session attendance is ${session.attendance_status}. Scans are only accepted when attendance is open.`,
      }, { status: 400 });
    }

    let targetMemberId: string | null = null;
    let verificationMethod = 'qr';

    if (manualMemberId) {
      // Manual fallback check-in
      targetMemberId = manualMemberId;
      verificationMethod = 'manual';
    } else if (qrPayload) {
      // Parse & validate QR payload
      const parsed = parseQRPayload(qrPayload);
      if (!parsed) {
        return NextResponse.json({ success: false, error: 'Invalid QR code format' }, { status: 400 });
      }

      // Query credential
      const { data: credential, error: credError } = await supabase
        .from('member_qr_credentials')
        .select('*')
        .eq('id', parsed.credentialId)
        .eq('is_active', true)
        .is('revoked_at', null)
        .single();

      if (credError || !credential) {
        return NextResponse.json({ success: false, error: 'Invalid or revoked QR code. Please request credential regeneration.' }, { status: 400 });
      }

      // Verify token
      const isMatch =
        parsed.tokenSecret === credential.token_salt ||
        verifyCredentialSecret(parsed.tokenSecret, credential.token_hash, credential.token_salt);

      if (!isMatch) {
        return NextResponse.json({ success: false, error: 'Cryptographic signature mismatch. Token is invalid or counterfeit.' }, { status: 400 });
      }

      targetMemberId = credential.user_id;
    } else {
      return NextResponse.json({ success: false, error: 'Either qrPayload or manualMemberId must be provided' }, { status: 400 });
    }

    // 2. Execute atomic attendance registration RPC
    const { data: rpcResult, error: rpcError } = await supabase.rpc('register_qr_attendance', {
      p_session_id: sessionId,
      p_member_id: targetMemberId,
      p_verified_by: user.id,
      p_verification_method: verificationMethod,
    });

    if (rpcError) {
      return NextResponse.json({ success: false, error: rpcError.message }, { status: 500 });
    }

    // 3. Fetch member details and bureau position for rich response card
    const { data: memberProfile } = await supabase
      .from('profiles')
      .select('id, full_name, email, student_id, study_field, avatar_path')
      .eq('id', targetMemberId)
      .single();

    const { data: bureauPositions } = await supabase
      .from('user_bureau_positions')
      .select('bureau_positions(display_name)')
      .eq('user_id', targetMemberId);

    const positionList = (bureauPositions || [])
      .map((bp: any) => bp.bureau_positions?.display_name)
      .filter(Boolean);

    const positionLabel = positionList.length > 0 ? positionList.join(' & ') : 'Club Member';

    if (rpcResult.already_registered) {
      const existingAtt = rpcResult.attendance;
      return NextResponse.json({
        success: false,
        alreadyRegistered: true,
        message: `Member already checked in at ${formatTunisTime(existingAtt.checked_in_at)} (${existingAtt.attendance_status.toUpperCase()})`,
        member: {
          id: targetMemberId,
          name: memberProfile?.full_name || 'Member',
          position: positionLabel,
          avatar: memberProfile?.avatar_path,
        },
        session: {
          id: session.id,
          title: session.title,
        },
        attendance: {
          checkedInAt: existingAtt.checked_in_at,
          arrivalTimeFormatted: formatTunisTime(existingAtt.checked_in_at),
          status: existingAtt.attendance_status,
          xpAwarded: existingAtt.xp_awarded,
        },
      });
    }

    return NextResponse.json({
      success: true,
      alreadyRegistered: false,
      member: {
        id: targetMemberId,
        name: memberProfile?.full_name || rpcResult.member_name || 'Member',
        position: positionLabel,
        avatar: memberProfile?.avatar_path,
      },
      session: {
        id: session.id,
        title: session.title,
      },
      attendance: {
        checkedInAt: rpcResult.checked_in_at,
        arrivalTimeFormatted: formatTunisTime(rpcResult.checked_in_at),
        status: rpcResult.status,
        xpAwarded: rpcResult.xp_awarded,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown scan error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

