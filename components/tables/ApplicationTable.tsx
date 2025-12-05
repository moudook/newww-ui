
import React from 'react';
import { ApplicationData } from '../../types';
import { MoreHorizontal, Building2, MapPin } from 'lucide-react';
import { COL, HeaderCell, Cell, ExpandableContent } from './Shared';

interface ApplicationTableProps {
  data: ApplicationData[];
  onNameClick: (id: string, name: string) => void;
  onStatusChange?: (id: string, newStatus: any) => void;
}

export const ApplicationTable: React.FC<ApplicationTableProps> = ({ data, onNameClick, onStatusChange }) => {
  return (
    <div className="w-full h-full overflow-auto pb-20 font-sans">
      <table className="min-w-max border-separate border-spacing-0">
        <thead className="bg-white sticky top-0 z-40">
          <tr>
            <th className={`sticky left-0 z-50 bg-gray-50/80 px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest border-b-2 border-gray-200 ${COL.ID}`}>
              #
            </th>
            <th className={`sticky left-[90px] z-50 bg-gray-50/80 px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest border-b-2 border-gray-200 ${COL.COMPANY} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.05)]`}>
              Company
            </th>

            <HeaderCell width={COL.TEXT_MD}>Industry</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Location</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Founder</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Contact</HeaderCell>
            <HeaderCell width={COL.TEXT_MD}>Email</HeaderCell>
            <HeaderCell width={COL.DATE}>Date Added</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Startup Description</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Key Insight</HeaderCell>
            <HeaderCell width={COL.ACTION}></HeaderCell>
          </tr>
        </thead>
        <tbody className="bg-white">
          {data.map((row) => (
            <tr key={row.id} className="group/row transition-all duration-200">
              {/* Sticky ID */}
              <td className={`sticky left-0 z-30 bg-white group-hover/row:bg-lime-50/40 px-6 py-4 text-sm font-medium text-gray-400 border-b border-gray-100 transition-all duration-200 ${COL.ID}`}>
                {row.id.split('-')[1]}
              </td>
              {/* Sticky Company Name */}
              <td className={`sticky left-[90px] z-30 bg-white group-hover/row:bg-lime-50/40 px-6 py-4 text-base font-semibold text-gray-900 border-b border-gray-100 transition-all duration-200 ${COL.COMPANY} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.05)]`}>
                <button
                  onClick={() => onNameClick(row.id, row.companyName)}
                  className="w-full text-left flex items-center gap-4 group/btn"
                >
                   <div className="w-10 h-10 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center border border-lime-200 group-hover/btn:bg-lime-100 group-hover/btn:border-lime-300 group-hover/btn:text-lime-700 transition-all duration-200 shadow-sm">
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
                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lime-50 to-emerald-50 border border-lime-200 text-xs flex items-center justify-center font-bold text-lime-700 shadow-sm">
                      {row.founderName.charAt(0)}
                   </div>
                   <span className="text-gray-700 text-sm">{row.founderName}</span>
                </div>
              </Cell>
              <Cell className={`${COL.TEXT_MD} text-gray-500 text-sm`}>{row.founderContact}</Cell>
              <Cell className={`${COL.TEXT_MD} text-gray-500 text-sm`}>{row.email}</Cell>
              <Cell className={`${COL.DATE} text-gray-500`}>
                 <div className="flex items-center gap-2 text-sm">
                    {new Date(row.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                 </div>
              </Cell>

              <Cell className={`${COL.TEXT_LG}`}>
                  <ExpandableContent content={row.startupDescription} widthClass={COL.TEXT_LG}/>
              </Cell>

              <Cell className={`${COL.TEXT_LG}`}>
                <ExpandableContent content={row.keyInsight} widthClass={COL.TEXT_LG} />
              </Cell>

              <Cell className={`${COL.ACTION} text-right`}>
                  <button className="text-gray-300 hover:text-lime-600 p-2 hover:bg-lime-50 rounded-xl transition-all duration-200"><MoreHorizontal size={18} /></button>
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
