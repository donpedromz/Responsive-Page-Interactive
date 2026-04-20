import React, { forwardRef } from 'react';

type FullScreenCanvasProps = React.CanvasHTMLAttributes<HTMLCanvasElement>;

export const FullScreenCanvas = forwardRef<HTMLCanvasElement, FullScreenCanvasProps>(
  (props, ref) => {
    return (
      <canvas
        ref={ref}
        {...props}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'block',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          cursor: 'none',
          ...props.style,
        }}
      />
    );
  }
);

FullScreenCanvas.displayName = 'FullScreenCanvas';
