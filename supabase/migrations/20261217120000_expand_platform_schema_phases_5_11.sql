-- CodeQuest: Phases 5-11 database expansion
-- Applied manually in Supabase on 2026-12-17.
-- Adds 40 tables (including merged integration_event_logs) to the existing 60-table schema.
-- RLS is enabled here; policies and grants are intentionally deferred to the security phase.
BEGIN;

-- Phase 5: Project reviews
CREATE TABLE IF NOT EXISTS public.project_review_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
 submission_id uuid REFERENCES public.submissions(id) ON DELETE CASCADE,
 requested_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 review_type text NOT NULL DEFAULT 'standard',
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','assigned','in_review','completed','cancelled')),
 description text, requested_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (project_id IS NOT NULL OR submission_id IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.project_review_assignments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 request_id uuid NOT NULL REFERENCES public.project_review_requests(id) ON DELETE CASCADE,
 reviewer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned','accepted','declined','completed')),
 assigned_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
 UNIQUE(request_id,reviewer_id)
);
CREATE TABLE IF NOT EXISTS public.review_criteria (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, description text,
 max_score numeric(8,2) NOT NULL DEFAULT 10 CHECK (max_score > 0),
 is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.project_reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 request_id uuid NOT NULL REFERENCES public.project_review_requests(id) ON DELETE CASCADE,
 reviewer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 overall_score numeric(8,2), feedback text,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','returned')),
 submitted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(request_id,reviewer_id)
);
CREATE TABLE IF NOT EXISTS public.project_review_scores (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 review_id uuid NOT NULL REFERENCES public.project_reviews(id) ON DELETE CASCADE,
 criterion_id uuid NOT NULL REFERENCES public.review_criteria(id) ON DELETE RESTRICT,
 score numeric(8,2) NOT NULL CHECK (score >= 0), comments text,
 UNIQUE(review_id,criterion_id)
);
CREATE TABLE IF NOT EXISTS public.project_review_comments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 review_id uuid NOT NULL REFERENCES public.project_reviews(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 comment text NOT NULL, is_private boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.project_revision_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 review_id uuid NOT NULL REFERENCES public.project_reviews(id) ON DELETE CASCADE,
 requested_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 description text NOT NULL,
 status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','submitted','approved','rejected','closed')),
 due_at timestamptz, resolved_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 6: Lumen AI Tutor
CREATE TABLE IF NOT EXISTS public.ai_tutor_conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 title text, context jsonb NOT NULL DEFAULT '{}'::jsonb,
 status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived','deleted')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.ai_tutor_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 conversation_id uuid NOT NULL REFERENCES public.ai_tutor_conversations(id) ON DELETE CASCADE,
 sender_type text NOT NULL CHECK (sender_type IN ('user','assistant','system')),
 content text NOT NULL, metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 token_count integer CHECK (token_count IS NULL OR token_count >= 0),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.ai_tutor_attachments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 conversation_id uuid NOT NULL REFERENCES public.ai_tutor_conversations(id) ON DELETE CASCADE,
 message_id uuid REFERENCES public.ai_tutor_messages(id) ON DELETE SET NULL,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 storage_path text NOT NULL, file_name text NOT NULL, mime_type text,
 file_size bigint CHECK (file_size IS NULL OR file_size >= 0), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.ai_tutor_feedback (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 conversation_id uuid NOT NULL REFERENCES public.ai_tutor_conversations(id) ON DELETE CASCADE,
 message_id uuid REFERENCES public.ai_tutor_messages(id) ON DELETE SET NULL,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 rating smallint CHECK (rating BETWEEN 1 AND 5), feedback text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.ai_tutor_usage (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 conversation_id uuid REFERENCES public.ai_tutor_conversations(id) ON DELETE SET NULL,
 model_name text, input_tokens integer NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
 output_tokens integer NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
 estimated_cost numeric(12,6) NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
 created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 7: Student Hub
CREATE TABLE IF NOT EXISTS public.hub_groups (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, description text,
 created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','private','school')),
 status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived','suspended')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.hub_group_members (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 group_id uuid NOT NULL REFERENCES public.hub_groups(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 member_role text NOT NULL DEFAULT 'member' CHECK (member_role IN ('owner','moderator','member')),
 status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending','active','removed','banned')),
 joined_at timestamptz NOT NULL DEFAULT now(), UNIQUE(group_id,user_id)
);
CREATE TABLE IF NOT EXISTS public.hub_posts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 group_id uuid REFERENCES public.hub_groups(id) ON DELETE SET NULL,
 content text NOT NULL, attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
 visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','followers','group','private')),
 status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','hidden','deleted')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.hub_comments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 post_id uuid NOT NULL REFERENCES public.hub_posts(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 parent_comment_id uuid REFERENCES public.hub_comments(id) ON DELETE CASCADE,
 content text NOT NULL, status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','hidden','deleted')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.hub_reactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 post_id uuid REFERENCES public.hub_posts(id) ON DELETE CASCADE,
 comment_id uuid REFERENCES public.hub_comments(id) ON DELETE CASCADE,
 reaction_type text NOT NULL DEFAULT 'like', created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((post_id IS NOT NULL)::integer + (comment_id IS NOT NULL)::integer = 1),
 UNIQUE(user_id,post_id,reaction_type), UNIQUE(user_id,comment_id,reaction_type)
);
CREATE TABLE IF NOT EXISTS public.hub_follows (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 follower_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 following_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(), CHECK (follower_id <> following_id),
 UNIQUE(follower_id,following_id)
);
CREATE TABLE IF NOT EXISTS public.hub_bookmarks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 post_id uuid NOT NULL REFERENCES public.hub_posts(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,post_id)
);
CREATE TABLE IF NOT EXISTS public.hub_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 post_id uuid REFERENCES public.hub_posts(id) ON DELETE CASCADE,
 comment_id uuid REFERENCES public.hub_comments(id) ON DELETE CASCADE,
 reason text NOT NULL, details text,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewing','resolved','dismissed')),
 reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 reviewed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((post_id IS NOT NULL)::integer + (comment_id IS NOT NULL)::integer = 1)
);

-- Phase 8: Patron and administration
CREATE TABLE IF NOT EXISTS public.patron_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
 organization_name text, biography text, website text, contact_email text,
 verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.patron_sponsorships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 patron_id uuid NOT NULL REFERENCES public.patron_profiles(id) ON DELETE RESTRICT,
 title text NOT NULL, description text, sponsorship_type text NOT NULL DEFAULT 'general',
 amount numeric(14,2) CHECK (amount IS NULL OR amount >= 0), currency text NOT NULL DEFAULT 'UGX',
 starts_at timestamptz, ends_at timestamptz,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','completed','cancelled')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.sponsorship_allocations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 sponsorship_id uuid NOT NULL REFERENCES public.patron_sponsorships(id) ON DELETE CASCADE,
 school_id uuid REFERENCES public.schools(id) ON DELETE SET NULL,
 user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 amount numeric(14,2) NOT NULL CHECK (amount >= 0), currency text NOT NULL DEFAULT 'UGX',
 purpose text, allocated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (school_id IS NOT NULL OR user_id IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.patron_updates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 patron_id uuid NOT NULL REFERENCES public.patron_profiles(id) ON DELETE CASCADE,
 sponsorship_id uuid REFERENCES public.patron_sponsorships(id) ON DELETE SET NULL,
 title text NOT NULL, content text NOT NULL,
 visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','private','sponsors')),
 published_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 action text NOT NULL, target_type text, target_id text,
 details jsonb NOT NULL DEFAULT '{}'::jsonb, ip_address inet, user_agent text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.moderation_actions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 moderator_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 target_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 target_type text NOT NULL, target_id text NOT NULL, action text NOT NULL,
 reason text, duration_until timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 9: Notifications and support
CREATE TABLE IF NOT EXISTS public.notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 notification_type text NOT NULL, title text NOT NULL, message text,
 data jsonb NOT NULL DEFAULT '{}'::jsonb, read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.notification_preferences (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 notification_type text NOT NULL, in_app_enabled boolean NOT NULL DEFAULT true,
 email_enabled boolean NOT NULL DEFAULT true, push_enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,notification_type)
);
CREATE TABLE IF NOT EXISTS public.notification_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
 channel text NOT NULL CHECK (channel IN ('in_app','email','push')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','cancelled')),
 attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0), error_message text,
 delivered_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.support_tickets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 subject text NOT NULL, category text,
 priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
 status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','waiting','resolved','closed')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz
);
CREATE TABLE IF NOT EXISTS public.support_ticket_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
 sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 message text NOT NULL, is_internal boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.support_ticket_attachments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
 message_id uuid REFERENCES public.support_ticket_messages(id) ON DELETE CASCADE,
 uploaded_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 storage_path text NOT NULL, file_name text NOT NULL, mime_type text,
 file_size bigint CHECK (file_size IS NULL OR file_size >= 0), created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 10: Storage and integrations
CREATE TABLE IF NOT EXISTS public.storage_objects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 bucket_name text NOT NULL, object_path text NOT NULL, file_name text, mime_type text,
 file_size bigint CHECK (file_size IS NULL OR file_size >= 0),
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(bucket_name,object_path)
);
CREATE TABLE IF NOT EXISTS public.external_integrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, provider text NOT NULL,
 integration_type text NOT NULL, configuration jsonb NOT NULL DEFAULT '{}'::jsonb,
 credentials_encrypted jsonb, is_active boolean NOT NULL DEFAULT false,
 created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.webhook_endpoints (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, endpoint_url text NOT NULL,
 secret_reference text, subscribed_events text[] NOT NULL DEFAULT '{}',
 is_active boolean NOT NULL DEFAULT true, created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.integration_event_logs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 integration_id uuid REFERENCES public.external_integrations(id) ON DELETE CASCADE,
 webhook_endpoint_id uuid REFERENCES public.webhook_endpoints(id) ON DELETE CASCADE,
 event_type text NOT NULL CHECK (event_type IN ('sync','webhook')),
 event_name text, status text NOT NULL DEFAULT 'pending'
 CHECK (status IN ('pending','running','success','failed','retrying','cancelled')),
 records_processed integer NOT NULL DEFAULT 0 CHECK (records_processed >= 0),
 attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0), response_status integer,
 response_body text, error_message text, payload jsonb NOT NULL DEFAULT '{}'::jsonb,
 details jsonb NOT NULL DEFAULT '{}'::jsonb, started_at timestamptz, finished_at timestamptz,
 next_attempt_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((event_type='sync' AND integration_id IS NOT NULL AND webhook_endpoint_id IS NULL)
     OR (event_type='webhook' AND webhook_endpoint_id IS NOT NULL AND integration_id IS NULL))
);

-- Phase 11: Analytics
CREATE TABLE IF NOT EXISTS public.analytics_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 event_name text NOT NULL, event_category text,
 properties jsonb NOT NULL DEFAULT '{}'::jsonb, session_id text,
 occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.user_daily_activity (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 activity_date date NOT NULL DEFAULT CURRENT_DATE,
 login_count integer NOT NULL DEFAULT 0 CHECK (login_count >= 0),
 lessons_completed integer NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
 questions_attempted integer NOT NULL DEFAULT 0 CHECK (questions_attempted >= 0),
 minutes_active integer NOT NULL DEFAULT 0 CHECK (minutes_active >= 0),
 points_earned integer NOT NULL DEFAULT 0 CHECK (points_earned >= 0), UNIQUE(user_id,activity_date)
);
CREATE TABLE IF NOT EXISTS public.platform_daily_metrics (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), metric_date date NOT NULL UNIQUE DEFAULT CURRENT_DATE,
 total_users bigint NOT NULL DEFAULT 0 CHECK (total_users >= 0),
 active_users bigint NOT NULL DEFAULT 0 CHECK (active_users >= 0),
 new_users bigint NOT NULL DEFAULT 0 CHECK (new_users >= 0),
 lessons_completed bigint NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
 submissions_count bigint NOT NULL DEFAULT 0 CHECK (submissions_count >= 0),
 competitions_completed bigint NOT NULL DEFAULT 0 CHECK (competitions_completed >= 0),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.competition_analytics (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 competition_id uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
 metric_name text NOT NULL, metric_value numeric(16,4) NOT NULL DEFAULT 0,
 dimensions jsonb NOT NULL DEFAULT '{}'::jsonb, calculated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(competition_id,metric_name,calculated_at)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_review_requests_status ON public.project_review_requests(status);
CREATE INDEX IF NOT EXISTS idx_review_assignments_reviewer ON public.project_review_assignments(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_project_reviews_request ON public.project_reviews(request_id);
CREATE INDEX IF NOT EXISTS idx_review_comments_review ON public.project_review_comments(review_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_tutor_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON public.ai_tutor_messages(conversation_id,created_at);
CREATE INDEX IF NOT EXISTS idx_ai_attachments_user ON public.ai_tutor_attachments(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON public.ai_tutor_usage(user_id,created_at);
CREATE INDEX IF NOT EXISTS idx_hub_posts_author ON public.hub_posts(author_id,created_at);
CREATE INDEX IF NOT EXISTS idx_hub_posts_group ON public.hub_posts(group_id,created_at);
CREATE INDEX IF NOT EXISTS idx_hub_comments_post ON public.hub_comments(post_id,created_at);
CREATE INDEX IF NOT EXISTS idx_hub_members_user ON public.hub_group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_hub_reports_status ON public.hub_reports(status);
CREATE INDEX IF NOT EXISTS idx_sponsorships_patron ON public.patron_sponsorships(patron_id);
CREATE INDEX IF NOT EXISTS idx_allocations_sponsorship ON public.sponsorship_allocations(sponsorship_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON public.admin_audit_logs(actor_id,created_at);
CREATE INDEX IF NOT EXISTS idx_moderation_target ON public.moderation_actions(target_user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_status ON public.notification_deliveries(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON public.support_tickets(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON public.support_ticket_messages(ticket_id,created_at);
CREATE INDEX IF NOT EXISTS idx_storage_objects_owner ON public.storage_objects(owner_id);
CREATE INDEX IF NOT EXISTS idx_integration_logs_integration ON public.integration_event_logs(integration_id);
CREATE INDEX IF NOT EXISTS idx_integration_logs_webhook ON public.integration_event_logs(webhook_endpoint_id);
CREATE INDEX IF NOT EXISTS idx_integration_logs_status ON public.integration_event_logs(status);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name ON public.analytics_events(event_name,occurred_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user ON public.analytics_events(user_id,occurred_at);
CREATE INDEX IF NOT EXISTS idx_user_daily_activity_date ON public.user_daily_activity(activity_date);
CREATE INDEX IF NOT EXISTS idx_competition_analytics_competition ON public.competition_analytics(competition_id);

-- updated_at triggers
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['ai_tutor_conversations','hub_posts','patron_profiles','external_integrations','webhook_endpoints','support_tickets']
 LOOP
  EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I',t||'_updated_at',t);
  EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()',t||'_updated_at',t);
 END LOOP;
END $$;

-- Enable RLS; policies are intentionally handled in a later security migration.
ALTER TABLE public.project_review_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_review_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_review_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_review_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_revision_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patron_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patron_sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsorship_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patron_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_endpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_event_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_daily_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_analytics ENABLE ROW LEVEL SECURITY;

COMMIT;
