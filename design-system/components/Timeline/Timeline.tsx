import React from 'react'

export interface TimelineEvent {
  id: string
  title: React.ReactNode
  timestamp: string
  icon?: React.ReactNode
}

export interface TimelineProps {
  events: TimelineEvent[]
}

export function Timeline({ events }: TimelineProps) {
  return (
    <div className="timeline-demo">
      {events.map((event, idx) => (
        <div className="timeline-event" key={event.id}>
          <div className="timeline-icon-col">
            {event.icon ?? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="8" r="3" />
              </svg>
            )}
            {idx < events.length - 1 && <div className="timeline-connector" />}
          </div>
          <div className="timeline-text">
            {event.title} <span className="timestamp">{event.timestamp}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
