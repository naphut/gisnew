-- KPI Tracker Database Schema for Supabase

-- Create kpi_data table to store daily KPI entries
CREATE TABLE IF NOT EXISTS kpi_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch TEXT NOT NULL,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('OK', 'NO')),
  week_number INTEGER NOT NULL,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(branch, date)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_kpi_branch ON kpi_data(branch);
CREATE INDEX IF NOT EXISTS idx_kpi_date ON kpi_data(date);
CREATE INDEX IF NOT EXISTS idx_kpi_branch_date ON kpi_data(branch, date);
CREATE INDEX IF NOT EXISTS idx_kpi_month_year ON kpi_data(month, year);

-- Enable RLS
ALTER TABLE kpi_data ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read (for Telegram bot and web app)
CREATE POLICY "kpi_data_select_all"
  ON kpi_data FOR SELECT
  USING (true);

-- Allow anyone to insert (for web app data entry)
CREATE POLICY "kpi_data_insert_all"
  ON kpi_data FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update (for editing existing entries)
CREATE POLICY "kpi_data_update_all"
  ON kpi_data FOR UPDATE
  USING (true);

-- Allow anyone to delete
CREATE POLICY "kpi_data_delete_all"
  ON kpi_data FOR DELETE
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_kpi_data_updated_at
  BEFORE UPDATE ON kpi_data
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
