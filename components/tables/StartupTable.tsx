
import React from 'react';
import { StartupData } from '../../types';
import { Building2, Calendar, MapPin } from 'lucide-react';
import { COL, HeaderCell, Cell, ExpandableContent } from './Shared';

interface StartupTableProps {
  data: StartupData[];
  onNameClick: (id: string, name: string) => void;
}

export const StartupTable: React.FC<StartupTableProps> = ({ data, onNameClick }) => {
  return (
    <div className="w-full h-full overflow-auto pb-20 font-sans">
      <table className="min-w-max border-separate border-spacing-0">
        <thead className="bg-white sticky top-0 z-40">
          <tr>
            <th className={`sticky left-0 z-50 bg-white px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 ${COL.ID}`}>
              #
            </th>
            <th className={`sticky left-[90px] z-50 bg-white px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 ${COL.COMPANY} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.02)]`}>
              Company
            </th>
            <HeaderCell width={COL.TEXT_MD}>Industry</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Location</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Founder</HeaderCell>
            <HeaderCell width={COL.NUM}>Round</HeaderCell>
            <HeaderCell width={COL.NUM}>Amount</HeaderCell>
            <HeaderCell width={COL.NUM}>Valuation</HeaderCell>
            <HeaderCell width={COL.STATUS}>Status</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Deal Lead</HeaderCell>
            <HeaderCell width={COL.DATE}>Date Added</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Summary</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Notes</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Next Action</HeaderCell>
            <HeaderCell width={COL.DATE}>Reminder Date</HeaderCell>
            <HeaderCell width={COL.NUM}>App ID</HeaderCell>
          </tr>
        </thead>
        <tbody className="bg-white">
          {data.map((row) => (
            <tr key={row.id} className="group/row transition-all duration-200">
              <td className={`sticky left-0 z-30 bg-white group-hover/row:bg-lime-50/30 px-6 py-4 text-sm text-gray-300 font-medium border-b border-gray-50/80 transition-all duration-200 ${COL.ID}`}>
                {row.id.split('-')[1]}
              </td>
              <td className={`sticky left-[90px] z-30 bg-white group-hover/row:bg-lime-50/30 px-6 py-4 text-base font-semibold text-gray-900 border-b border-gray-50/80 transition-all duration-200 ${COL.COMPANY} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.02)]`}>
                <button
                  onClick={() => onNameClick(row.id, row.companyName)}
                  className="text-left w-full flex items-center gap-4 group/btn"
                >
                  <div className="w-10 h-10 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center border border-lime-100 group-hover/btn:bg-lime-100 group-hover/btn:border-lime-200 group-hover/btn:text-lime-700 transition-all duration-200">
                      <Building2 size={18} />
                   </div>
                  <span className="truncate group-hover/btn:text-lime-700 transition-colors duration-200">{row.companyName}</span>
                </button>
              </td>
              <Cell className={`${COL.TEXT_MD} font-medium text-gray-700`}>{row.industry}</Cell>
              <Cell className={`${COL.TEXT_MD}`}>
                 <div className="flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={14} className="text-lime-500" />
                    {row.location.split(',')[0]}
                 </div>
              </Cell>
              <Cell className={COL.TEXT_MD}>
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lime-50 to-emerald-50 border border-lime-100 text-xs flex items-center justify-center font-bold text-lime-600">
                      {row.founderName.charAt(0)}
                   </div>
                   <span className="text-gray-700 text-sm">{row.founderName}</span>
                </div>
              </Cell>
              <Cell className={COL.NUM}><span className="bg-lime-50 border border-lime-100 px-2.5 py-1 rounded-lg text-xs font-semibold text-lime-700">{row.round}</span></Cell>
              <Cell className={`${COL.NUM} font-mono text-sm font-medium text-gray-700`}>{row.amountRaising}</Cell>
              <Cell className={`${COL.NUM} font-mono text-sm text-gray-400`}>{row.valuation}</Cell>
              <Cell className={COL.STATUS}>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                  row.status === 'active' ? 'bg-lime-50 text-lime-700 border border-lime-200' :
                  row.status === 'exited' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                  'bg-gray-50 text-gray-500 border border-gray-100'
                }`}>
                  {row.status}
                </span>
              </Cell>
              <Cell className={`${COL.TEXT_MD} text-gray-600 text-sm`}>{row.dealLead}</Cell>
              <Cell className={`${COL.DATE} text-gray-500`}>
                 <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} className="text-lime-500"/>
                    {new Date(row.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                 </div>
              </Cell>
              <Cell className={`${COL.TEXT_LG}`}>
                 <ExpandableContent content={row.summary} widthClass={COL.TEXT_LG} />
              </Cell>
              <Cell className={`${COL.TEXT_LG}`}>
                 <ExpandableContent content={row.notes} widthClass={COL.TEXT_LG} />
              </Cell>
              <Cell className={`${COL.TEXT_LG}`}>
                 <ExpandableContent content={row.nextAction} widthClass={COL.TEXT_LG} />
              </Cell>
              <Cell className={`${COL.DATE} text-gray-500`}>
                 <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} className="text-lime-500"/>
                    {row.reminderDate ? new Date(row.reminderDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
                 </div>
              </Cell>
              <Cell className={`${COL.NUM} text-gray-300 font-mono text-sm`}>{row.applicationId}</Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
