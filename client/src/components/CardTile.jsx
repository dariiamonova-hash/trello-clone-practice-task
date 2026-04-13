import { Draggable } from '@hello-pangea/dnd';
import DueDateBadge from './DueDateBadge.jsx';

export default function CardTile({ card, index, onClick }) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className="rounded-lg p-2.5 mb-2 cursor-pointer transition-all"
          style={{
            background: snapshot.isDragging ? '#1e2840' : 'var(--bg-surface)',
            border: `1px solid ${snapshot.isDragging ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.06)'}`,
            boxShadow: snapshot.isDragging
              ? '0 0 24px rgba(99,102,241,0.3), 0 8px 32px rgba(0,0,0,0.5)'
              : 'none',
            transform: snapshot.isDragging ? 'rotate(2deg)' : 'none',
          }}
          onMouseEnter={e => {
            if (!snapshot.isDragging) {
              e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)';
              e.currentTarget.style.boxShadow = '0 0 16px rgba(99,102,241,0.1)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseLeave={e => {
            if (!snapshot.isDragging) {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }
          }}
        >
          {card.labels && card.labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                  className="w-8 h-1.5 rounded-full inline-block"
                  style={{
                    backgroundColor: label.color,
                    boxShadow: `0 0 6px ${label.color}60`,
                  }}
                  title={label.text}
                />
              ))}
            </div>
          )}

          <p className="text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
            {card.title}
          </p>

          {(card.dueDate || (card.checklists && card.checklists.length > 0)) && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {card.dueDate && <DueDateBadge date={card.dueDate} />}
              {card.checklists && card.checklists.length > 0 && (
                <span
                  className="text-xs flex items-center gap-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  {card.checklists.reduce((acc, cl) => acc + (cl.items?.filter((i) => i.checked).length || 0), 0)}
                  /
                  {card.checklists.reduce((acc, cl) => acc + (cl.items?.length || 0), 0)}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}
