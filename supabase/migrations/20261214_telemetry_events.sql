-- التليمترية المجهولة الهوية (Offline-first) لتحسين جودة التمارين والورشات
-- سياسة أمان صارمة: INSERT فقط لدور anon، وصفر SELECT / UPDATE / DELETE لدور anon.

CREATE TABLE IF NOT EXISTS public.telemetry_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_device_id text NOT NULL CHECK (char_length(anon_device_id) BETWEEN 8 AND 64),
  event_type text NOT NULL CHECK (
    event_type IN (
      'bac_answer',
      'methodo_complete',
      'lesson_done',
      'error_logged',
      'session_open'
    )
  ),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (
    jsonb_typeof(payload) = 'object'
    AND octet_length(payload::text) <= 4096
  ),
  app_version text NOT NULL CHECK (char_length(app_version) BETWEEN 1 AND 32),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_events_type_created
  ON public.telemetry_events (event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_telemetry_events_device
  ON public.telemetry_events (anon_device_id);

ALTER TABLE public.telemetry_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_only" ON public.telemetry_events;
CREATE POLICY "anon_insert_only"
  ON public.telemetry_events
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- حماية إضافية على مستوى الصلاحيات: منع القراءة أو التعديل أو الحذف لدور anon
REVOKE SELECT, UPDATE, DELETE ON public.telemetry_events FROM anon;
GRANT INSERT ON public.telemetry_events TO anon;
