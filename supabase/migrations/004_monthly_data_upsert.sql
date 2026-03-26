-- UPSERT 用ユニーク制約
ALTER TABLE monthly_data
  ADD CONSTRAINT monthly_data_unique_entry
  UNIQUE (company_id, user_id, name, date);

-- admin が自 company の monthly_data に INSERT/UPDATE できるポリシー
CREATE POLICY "admins can insert own company data"
  ON monthly_data FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_users
      WHERE company_users.user_id = auth.uid()
        AND company_users.company_id = monthly_data.company_id
        AND company_users.role = 'admin'
    )
  );

CREATE POLICY "admins can update own company data"
  ON monthly_data FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM company_users
      WHERE company_users.user_id = auth.uid()
        AND company_users.company_id = monthly_data.company_id
        AND company_users.role = 'admin'
    )
  );

-- system_admin は UPDATE も可能
CREATE POLICY "system_admin can update all data"
  ON monthly_data FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM company_users
      WHERE company_users.user_id = auth.uid()
        AND company_users.role = 'system_admin'
    )
  );
