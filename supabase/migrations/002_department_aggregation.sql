-- department 所属ユーザの月次データを合算する関数
CREATE OR REPLACE FUNCTION get_monthly_data_by_department(dept_id uuid)
RETURNS TABLE(name text, target numeric, actual numeric, date date)
LANGUAGE sql STABLE
AS $$
  SELECT
    md.name,
    SUM(md.target) AS target,
    SUM(md.actual) AS actual,
    md.date
  FROM monthly_data md
  JOIN profiles p ON p.id = md.user_id
  WHERE p.department_id = dept_id
  GROUP BY md.name, md.date
  ORDER BY md.date ASC, md.name ASC;
$$;
