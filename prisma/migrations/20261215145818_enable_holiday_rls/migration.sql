ALTER TABLE "Holiday" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Holiday" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON "Holiday";
CREATE POLICY tenant_isolation_policy ON "Holiday"
  USING ("workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), ''))
  WITH CHECK ("workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), ''));