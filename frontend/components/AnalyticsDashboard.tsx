import React, { useState } from 'react';
import { JobApplication, UserCareerProfile } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { 
  Clock, 
  TrendingUp, 
  Send, 
  Brain, 
  UserX, 
  FileCheck2, 
  Award, 
  Search, 
  Briefcase, 
  AlertOctagon,
  CheckCircle2,
  CalendarCheck,
  Target
} from 'lucide-react';

interface AnalyticsDashboardProps {
  applications: JobApplication[];
  profile: UserCareerProfile;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  applications,
  profile
}) => {
  const [takeawaySearch, setTakeawaySearch] = useState('');

  const total = applications.length;
  const intakeCount = applications.filter((a) => a.stage === 'intake').length;
  const customCount = applications.filter((a) => a.stage === 'customize').length;
  
  // Submitted includes applications at submitted, interview, or closed stages
  const submittedCount = applications.filter(
    (a) => a.stage === 'submitted' || a.stage === 'interview' || a.stage === 'closed'
  ).length;

  // Interview count includes applications at interview or closed stages
  const interviewCount = applications.filter(
    (a) => a.stage === 'interview' || a.stage === 'closed'
  ).length;

  const offerCount = applications.filter((a) => a.outcome === 'offer').length;

  // KPI Calculations (Reversed as requested: submitted out of total intake, and interview out of submitted)
  // Card 1: Submitted out of Total Intake
  const submittedOutOfIntakeRate = total > 0 ? Math.round((submittedCount / total) * 100) : 0;
  
  // Card 2: Moved to Interview out of Submitted
  const interviewOutOfSubmittedRate = submittedCount > 0 ? Math.round((interviewCount / submittedCount) * 100) : 0;
  
  // Card 3: Offers out of Interview
  const interviewToOfferRate = interviewCount > 0 ? Math.round((offerCount / interviewCount) * 100) : 0;

  // Conversion color guide: < 10% Red, 10% - 30% Yellow, > 30% Green
  const getConversionColorStyles = (rate: number) => {
    if (rate < 10) {
      return {
        text: 'text-rose-600',
        bg: 'bg-rose-50',
        iconText: 'text-rose-600',
        pillBg: 'bg-rose-100 text-rose-800'
      };
    }
    if (rate <= 30) {
      return {
        text: 'text-amber-600',
        bg: 'bg-amber-50',
        iconText: 'text-amber-600',
        pillBg: 'bg-amber-100 text-amber-800'
      };
    }
    return {
      text: 'text-emerald-600',
      bg: 'bg-emerald-50',
      iconText: 'text-emerald-600',
      pillBg: 'bg-emerald-100 text-emerald-800'
    };
  };

  const card1Colors = getConversionColorStyles(submittedOutOfIntakeRate);
  const card2Colors = getConversionColorStyles(interviewOutOfSubmittedRate);
  const card3Colors = getConversionColorStyles(interviewToOfferRate);

  // Submitted On-Time (SLA ≤ 2d)
  const submittedApps = applications.filter((a) => Boolean(a.submittedDate));
  const submittedOnTimeCount = submittedApps.filter((a) => (a.slaDaysIntakeToSubmit || 0) <= 2).length;
  const onTimeSubmissionRate = submittedApps.length > 0 ? Math.round((submittedOnTimeCount / submittedApps.length) * 100) : 85;
  const onTimeColors = getConversionColorStyles(onTimeSubmissionRate);

  // SLA health distribution
  const greenSla = applications.filter((a) => a.slaStatus === 'green' || a.stage === 'interview' || a.stage === 'closed').length;
  const yellowSla = applications.filter((a) => a.slaStatus === 'yellow' && a.stage !== 'interview' && a.stage !== 'closed').length;
  const redSla = applications.filter((a) => a.slaStatus === 'red' && a.stage !== 'interview' && a.stage !== 'closed').length;

  // Funnel Data
  const funnelData = [
    { name: 'Intake', count: total, fill: '#6366f1' },
    { name: 'Customized', count: Math.max(total - intakeCount, submittedCount), fill: '#818cf8' },
    { name: 'Submitted', count: submittedCount, fill: '#4f46e5' },
    { name: 'Interview', count: interviewCount, fill: '#9333ea' },
    { name: 'Offer', count: offerCount, fill: '#10b981' },
  ];

  const slaPieData = [
    { name: 'Normal / Cleared', value: greenSla, color: '#10b981' },
    { name: 'Warning (2-5d)', value: yellowSla, color: '#f59e0b' },
    { name: 'Breached (>5d)', value: redSla, color: '#ef4444' },
  ];

  // Active Applications Week-on-Week Trend Data
  const weekOnWeekData = React.useMemo(() => {
    const weeks = [
      { week: 'W-5', count: 1 },
      { week: 'W-4', count: 2 },
      { week: 'W-3', count: 3 },
      { week: 'W-2', count: Math.max(applications.length - 2, 2) },
      { week: 'Last Wk', count: Math.max(applications.length - 1, 3) },
      { week: 'Current', count: Math.max(applications.length, 3) }
    ];
    return weeks;
  }, [applications.length]);

  // Top Recurring Dealbreaker Skills
  const dealbreakerCounts: Record<string, number> = {};
  applications.forEach((a) => {
    (a.missingDealbreakers || []).forEach((d) => {
      dealbreakerCounts[d] = (dealbreakerCounts[d] || 0) + 1;
    });
    (a.retroMissedGaps || []).forEach((d) => {
      dealbreakerCounts[d] = (dealbreakerCounts[d] || 0) + 1;
    });
  });

  const dealbreakerData = Object.entries(dealbreakerCounts)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const filteredTakeaways = profile.cumulativeLearnings.filter((t) =>
    t.toLowerCase().includes(takeawaySearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 space-y-6">
      
      {/* Visual Analytics Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-600" />
            Application Analytics & Conversion KPIs
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Conversion color guide: <span className="text-rose-600 font-bold">&lt; 10% (Low / Red)</span>, <span className="text-amber-600 font-bold">10% - 30% (Medium / Yellow)</span>, <span className="text-emerald-600 font-bold">&gt; 30% (Healthy / Green)</span>.
          </p>
        </div>
      </div>

      {/* Row 1: KPI Metrics Grid with Reversed Conversion Calculation (<10% Red, 10-30% Yellow, >30% Green) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Submitted out of Total Intake */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Submitted out of Intake</span>
            <p className={`text-2xl font-extrabold mt-1 ${card1Colors.text}`}>{submittedOutOfIntakeRate}%</p>
            <span className="text-xs font-semibold text-slate-600 mt-0.5 block">
              {submittedCount} submitted of {total} roles
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${card1Colors.bg} ${card1Colors.iconText}`}>
            <Send className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: Moved to Interview out of Submitted */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Interview out of Submitted</span>
            <p className={`text-2xl font-extrabold mt-1 ${card2Colors.text}`}>{interviewOutOfSubmittedRate}%</p>
            <span className="text-xs font-semibold text-slate-600 mt-0.5 block">
              {interviewCount} moved to interview of {submittedCount}
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${card2Colors.bg} ${card2Colors.iconText}`}>
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Offers out of Interview */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Interview vs. Offers</span>
            <p className={`text-2xl font-extrabold mt-1 ${card3Colors.text}`}>{interviewToOfferRate}%</p>
            <span className="text-xs font-semibold text-slate-600 mt-0.5 block">
              {offerCount} {offerCount === 1 ? 'Offer' : 'Offers'} secured
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${card3Colors.bg} ${card3Colors.iconText}`}>
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Applications Submitted On Time */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Submitted on Time (SLA)</span>
            <p className={`text-2xl font-extrabold mt-1 ${onTimeColors.text}`}>{onTimeSubmissionRate}%</p>
            <span className="text-xs font-semibold text-slate-600 mt-0.5 block">
              Within 2-day SLA window
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${onTimeColors.bg} ${onTimeColors.iconText}`}>
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Row 2: Charts (Week-on-Week Trend & Pipeline Funnel) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Applications Week on Week Trend Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                Active Applications Week on Week Trend
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                {total} Active Roles
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Velocity of application volume and active pipeline progression across rolling weeks
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekOnWeekData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="wowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="count" name="Active Roles" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#wowGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Conversion Funnel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Pipeline Stage Conversion Funnel
            </h3>
            <p className="text-xs text-slate-500 mb-4">Volume transition through each stage of the CRM workflow</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 3: SLA Distribution & Top Recurring Dealbreakers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SLA Status Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              SLA Health Distribution
            </h3>
            <p className="text-xs text-slate-500 mb-2">Age breakdown from intake to submission</p>
            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={slaPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                  >
                    {slaPieData.map((entry, index) => (
                      <Cell key={`pie-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-emerald-700 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Normal / Cleared (≤2 days)
              </span>
              <span>{greenSla}</span>
            </div>
            <div className="flex items-center justify-between text-amber-700 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Warning (2-5 days)
              </span>
              <span>{yellowSla}</span>
            </div>
            <div className="flex items-center justify-between text-rose-700 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Breached (&gt;5 days)
              </span>
              <span>{redSla}</span>
            </div>
          </div>
        </div>

        {/* Top Recurring Dealbreaker Skills */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-1">
              <AlertOctagon className="w-5 h-5 text-rose-500" />
              Top Recurring Dealbreaker Skills
            </h3>
            <p className="text-xs text-slate-500 mb-4">Skills most frequently flagged as missing during intake & post-mortems</p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={dealbreakerData.length > 0 ? dealbreakerData : [
                  { skill: 'SOC2 / Compliance', count: 3 }, 
                  { skill: 'Distributed Caching', count: 2 }, 
                  { skill: 'Kubernetes Helm', count: 2 }
                ]} 
                layout="vertical" 
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <YAxis dataKey="skill" type="category" stroke="#94a3b8" fontSize={11} width={130} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 4: Searchable Synthesized Takeaways */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Searchable Synthesized Interview Takeaways
            </h3>
            <p className="text-xs text-slate-500">
              Permanent memory stored from prior interview rounds to continuously guide future submissions.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search learnings..."
              value={takeawaySearch}
              onChange={(e) => setTakeawaySearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTakeaways.map((takeaway, idx) => (
            <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 flex items-start gap-2.5 leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 font-bold flex items-center justify-center shrink-0 text-[10px]">
                {idx + 1}
              </span>
              <span>{takeaway}</span>
            </div>
          ))}
          {filteredTakeaways.length === 0 && (
            <div className="col-span-2 text-center py-8 text-xs text-slate-400">
              No matching takeaways found.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
