-- 管理画面用 INSERT / DELETE ポリシー（system_admin のみ）
-- NOTE: 管理画面では service_role key（RLS バイパス）を使うため、
-- これらのポリシーは publishable key 経由でのアクセスを防ぐ安全策。

create policy "system_admin can create companies"
  on companies for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create departments"
  on departments for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can delete departments"
  on departments for delete
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create profiles"
  on profiles for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create company_users"
  on company_users for insert
  with check (
    exists (
      select 1 from company_users cu
      where cu.user_id = auth.uid()
        and cu.role = 'system_admin'
    )
  );
