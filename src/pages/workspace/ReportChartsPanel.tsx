import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts';
import type { StrainScoreBreakdown } from '../../lib/scoring/suitability';
import type { SurvivalCurvePoint } from '../../lib/scoring/survivalModel';

export function ReportChartsPanel({
  foodName,
  foodPh,
  curve,
  comparatorStrains,
  radarData,
}: {
  foodName: string;
  foodPh: number;
  curve: SurvivalCurvePoint[];
  comparatorStrains: StrainScoreBreakdown[];
  radarData: Array<Record<string, string | number>>;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-avoid-break">
      <div className="rounded-2xl border border-indigo-100 p-4 overflow-x-auto">
        <h3 className="text-xs font-bold text-text-primary mb-2">
          pH Survival Decay Curve ({foodName}, pH {foodPh.toFixed(1)})
        </h3>
        <LineChart width={380} height={210} data={curve}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="day" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 10]} tick={{ fontSize: 10 }} />
          <ReferenceLine y={7.0} stroke="#059669" strokeDasharray="3 3" />
          <Line type="monotone" dataKey="logCfu" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </div>

      <div className="rounded-2xl border border-indigo-100 p-4 overflow-x-auto">
        <h3 className="text-xs font-bold text-text-primary mb-2">Multi-Strain Comparative Radar Snapshot</h3>
        <RadarChart width={380} height={210} data={radarData}>
          <PolarGrid stroke="#CBD5E1" />
          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
          {comparatorStrains.map((p, idx) => (
            <Radar
              key={p.strain.id}
              name={p.strain.name.split(' ').slice(0, 2).join(' ')}
              dataKey={p.strain.id}
              stroke={['#4F46E5', '#0D9488', '#D97706'][idx]}
              fill={['#4F46E5', '#0D9488', '#D97706'][idx]}
              fillOpacity={0.16}
            />
          ))}
          <Legend wrapperStyle={{ fontSize: 10 }} />
        </RadarChart>
      </div>
    </div>
  );
}
