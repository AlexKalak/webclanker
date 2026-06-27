import { useErrorStore } from '../model/store';

// Renders displayable errors stacked at the bottom-right, above other blocks.
export function ErrorToaster() {
  const errors = useErrorStore((state) => state.errors);
  const visible = errors.filter((error) => error.shouldBeDisplayed);

  if (visible.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 360,
      }}
    >
      {visible.map((error) => (
        <div
          key={error.id}
          style={{
            background: '#dc2626',
            color: 'white',
            padding: '10px 14px',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            fontSize: 14,
          }}
        >
          {error.description}
        </div>
      ))}
    </div>
  );
}
