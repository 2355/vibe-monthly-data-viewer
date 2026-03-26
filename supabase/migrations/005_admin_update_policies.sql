-- system_admin がユーザのロール・部署を変更するための UPDATE ポリシー

CREATE POLICY "system_admin can update company_users"
  ON company_users FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM company_users cu
      WHERE cu.user_id = auth.uid()
        AND cu.role = 'system_admin'
    )
  );

CREATE POLICY "system_admin can update profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM company_users
      WHERE company_users.user_id = auth.uid()
        AND company_users.role = 'system_admin'
    )
  );
