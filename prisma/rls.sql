ALTER TABLE "Asset" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Holiday" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AttendanceLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeaveRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OnboardingChecklist" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Document" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HelpdeskRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CheckIn" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Survey" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS workspace_isolation_asset ON "Asset";
CREATE POLICY workspace_isolation_asset ON "Asset"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_holiday ON "Holiday";
CREATE POLICY workspace_isolation_holiday ON "Holiday"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_attendance ON "AttendanceLog";
CREATE POLICY workspace_isolation_attendance ON "AttendanceLog"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_leave ON "LeaveRequest";
CREATE POLICY workspace_isolation_leave ON "LeaveRequest"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_checklist ON "OnboardingChecklist";
CREATE POLICY workspace_isolation_checklist ON "OnboardingChecklist"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_document ON "Document";
CREATE POLICY workspace_isolation_document ON "Document"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_request ON "HelpdeskRequest";
CREATE POLICY workspace_isolation_request ON "HelpdeskRequest"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_checkin ON "CheckIn";
CREATE POLICY workspace_isolation_checkin ON "CheckIn"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_survey ON "Survey";
CREATE POLICY workspace_isolation_survey ON "Survey"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_notification ON "Notification";
CREATE POLICY workspace_isolation_notification ON "Notification"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));

DROP POLICY IF EXISTS workspace_isolation_audit ON "AuditLog";
CREATE POLICY workspace_isolation_audit ON "AuditLog"
  USING ("workspaceId" = current_setting('app.current_workspace_id', true));