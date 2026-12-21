import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function Chart({ counts }) {
  return (
    <div className="card stack">
      <h3>Rezervimet sipas statusit</h3>
      <div style={{ height: 195 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={counts} layout="vertical" margin={{ right: 14 }}>
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: 'var(--muted)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              dataKey="name"
              type="category"
              width={86}
              tick={{ fontSize: 12, fill: 'var(--muted)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ background: 'var(--bg)', borderRadius: 12 }}
              cursor={{ fill: 'var(--soft)' }}
            />
            <Bar dataKey="total" name="Rezervime" fill="var(--teal)" barSize={16} radius={5} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
