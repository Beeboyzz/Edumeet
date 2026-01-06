-- RPCs for atomic booking creation/cancellation
-- Generated 2026-01-03

CREATE OR REPLACE FUNCTION public.create_booking(p_time_slot_id uuid, p_student_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_slot record;
  v_campaign record;
  v_student record;
  v_booking_id uuid;
  v_max integer;
  v_existing_count integer;
BEGIN
  -- Lock the slot row to avoid race conditions on is_available flag
  SELECT * INTO v_slot
  FROM public.time_slots
  WHERE id = p_time_slot_id
  FOR UPDATE;

  IF v_slot IS NULL THEN
    RAISE EXCEPTION 'TIME_SLOT_NOT_FOUND';
  END IF;

  IF v_slot.is_available IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'TIME_SLOT_NOT_AVAILABLE';
  END IF;

  SELECT * INTO v_campaign
  FROM public.campaigns
  WHERE id = v_slot.campaign_id;

  IF v_campaign IS NULL THEN
    RAISE EXCEPTION 'CAMPAIGN_NOT_FOUND';
  END IF;

  IF v_campaign.status <> 'active' THEN
    RAISE EXCEPTION 'CAMPAIGN_NOT_ACTIVE';
  END IF;

  -- Optional: enforce campaign date window
  IF current_date < v_campaign.start_date OR current_date > v_campaign.end_date THEN
    RAISE EXCEPTION 'CAMPAIGN_OUT_OF_WINDOW';
  END IF;

  SELECT * INTO v_student
  FROM public.students
  WHERE id = p_student_id;

  IF v_student IS NULL THEN
    RAISE EXCEPTION 'STUDENT_NOT_FOUND';
  END IF;

  IF v_student.parent_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'STUDENT_NOT_OWNED_BY_PARENT';
  END IF;

  v_max := COALESCE(v_campaign.max_bookings_per_teacher, 1);

  IF v_max IS NOT NULL AND v_max > 0 THEN
    SELECT count(*) INTO v_existing_count
    FROM public.bookings b
    WHERE b.campaign_id = v_slot.campaign_id
      AND b.teacher_id = v_slot.teacher_id
      AND b.student_id = p_student_id
      AND b.status = 'confirmed';

    IF v_existing_count >= v_max THEN
      RAISE EXCEPTION 'MAX_BOOKINGS_REACHED';
    END IF;
  END IF;

  -- Insert booking. Unique constraint on time_slot_id guarantees no double booking.
  INSERT INTO public.bookings (time_slot_id, parent_user_id, student_id, teacher_id, campaign_id, status)
  VALUES (v_slot.id, auth.uid(), p_student_id, v_slot.teacher_id, v_slot.campaign_id, 'confirmed')
  RETURNING id INTO v_booking_id;

  UPDATE public.time_slots
  SET is_available = false
  WHERE id = v_slot.id;

  RETURN v_booking_id;

EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'TIME_SLOT_ALREADY_BOOKED';
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_booking(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.cancel_booking(p_booking_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking record;
  v_slot record;
  v_campaign record;
  v_deadline timestamptz;
BEGIN
  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF v_booking IS NULL THEN
    RAISE EXCEPTION 'BOOKING_NOT_FOUND';
  END IF;

  IF v_booking.parent_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'NOT_ALLOWED';
  END IF;

  IF v_booking.status <> 'confirmed' THEN
    RAISE EXCEPTION 'BOOKING_NOT_CONFIRMED';
  END IF;

  SELECT * INTO v_slot
  FROM public.time_slots
  WHERE id = v_booking.time_slot_id;

  SELECT * INTO v_campaign
  FROM public.campaigns
  WHERE id = v_booking.campaign_id;

  IF v_slot IS NULL OR v_campaign IS NULL THEN
    RAISE EXCEPTION 'INVALID_BOOKING_DATA';
  END IF;

  v_deadline := v_slot.start_time - make_interval(hours => COALESCE(v_campaign.cancellation_deadline_hours, 2));

  IF now() > v_deadline THEN
    RAISE EXCEPTION 'CANCELLATION_DEADLINE_PASSED';
  END IF;

  UPDATE public.bookings
  SET status = 'cancelled',
      cancelled_at = now()
  WHERE id = v_booking.id;

  UPDATE public.time_slots
  SET is_available = true
  WHERE id = v_slot.id;

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_booking(uuid) TO authenticated;
