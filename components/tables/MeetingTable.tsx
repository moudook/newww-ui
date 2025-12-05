
import React from 'react';
import { MeetingData, TranscriptChunk } from '../../types';
import { COL, HeaderCell, Cell, ExpandableContent } from './Shared';
import { Video } from 'lucide-react';

interface MeetingTableProps {
  data: MeetingData[];
  onNameClick: (id: string) => void;
}

const formatTranscript = (chunks: TranscriptChunk[] = []) => {
  if (!chunks || chunks.length === 0) return "No transcript available";
  return chunks.map(c => `[${new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}] ${c.speaker}: ${c.text}`).join('\n');
};

export const MeetingTable: React.FC<MeetingTableProps> = ({ data, onNameClick }) => {
  // Override ID width for Meetings as UUIDs are longer and text is larger
  const MEET_ID_WIDTH = "w-[280px] min-w-[280px]";

  return (
    <div className="w-full h-full overflow-auto pb-20 font-sans">
      <table className="min-w-max border-separate border-spacing-0">
        <thead className="bg-white sticky top-0 z-40">
          <tr>
            <th className={`sticky left-0 z-50 bg-white px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 ${MEET_ID_WIDTH} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.02)]`}>
              Meeting ID
            </th>
            <HeaderCell width={COL.TEXT_MD}>VC Lead</HeaderCell>
            <HeaderCell width={COL.DATE}>Start Time</HeaderCell>
            <HeaderCell width={COL.DATE}>End Time</HeaderCell>
            <HeaderCell width={COL.STATUS}>Status</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Transcript</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Chat History</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>Summary</HeaderCell>
            <HeaderCell width={COL.TEXT_LG}>VC Notes</HeaderCell>
          </tr>
        </thead>
        <tbody className="bg-white">
          {data.map((row) => (
            <tr key={row.id} className="group/row transition-all duration-200">
              <td className={`sticky left-0 z-30 bg-white group-hover/row:bg-lime-50/30 px-6 py-4 whitespace-nowrap text-sm font-mono border-b border-gray-50/80 transition-all duration-200 ${MEET_ID_WIDTH} shadow-[4px_0_12px_-4px_rgba(0,0,0,0.02)]`}>
                 <button
                  onClick={() => onNameClick(row.id)}
                  className="flex items-center gap-3 group/btn text-left"
                >
                  <div className="w-9 h-9 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center border border-lime-100 group-hover/btn:bg-lime-100 group-hover/btn:border-lime-200 group-hover/btn:text-lime-700 transition-all duration-200 flex-shrink-0">
                    <Video size={16} />
                  </div>
                  <span className="text-gray-700 group-hover/btn:text-lime-700 transition-colors duration-200 truncate">{row.id}</span>
                </button>
              </td>
              <Cell className={`${COL.TEXT_MD} font-medium text-sm text-gray-600`}>{row.vc_id}</Cell>
              <Cell className={`${COL.DATE} text-sm text-gray-500`}>{new Date(row.start_time).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: 'numeric', month: 'short', day: 'numeric' })}</Cell>
              <Cell className={`${COL.DATE} text-sm text-gray-400`}>{row.end_time ? new Date(row.end_time).toLocaleTimeString() : '-'}</Cell>
              <Cell className={COL.STATUS}>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                  row.status === 'in_progress' ? 'bg-lime-50 text-lime-700 border border-lime-200' :
                  row.status === 'completed' ? 'bg-gray-50 text-gray-500 border border-gray-100' :
                  'bg-rose-50 text-rose-500 border border-rose-100'
                }`}>
                   {row.status === 'in_progress' && <span className="w-2 h-2 bg-lime-500 rounded-full mr-2 animate-pulse"></span>}
                  {row.status.replace('_', ' ')}
                </span>
              </Cell>

              <Cell className={COL.TEXT_LG}>
                 <ExpandableContent content={formatTranscript(row.transcript)} widthClass={COL.TEXT_LG} />
              </Cell>
              <Cell className={COL.TEXT_LG}>
                 <ExpandableContent content={formatTranscript(row.chat_history)} widthClass={COL.TEXT_LG} />
              </Cell>

              <Cell className={COL.TEXT_LG}>
                 <ExpandableContent content={row.summary || '-'} widthClass={COL.TEXT_LG} />
              </Cell>
              <Cell className={COL.TEXT_LG}>
                 <ExpandableContent content={row.vc_notes || '-'} widthClass={COL.TEXT_LG} />
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
