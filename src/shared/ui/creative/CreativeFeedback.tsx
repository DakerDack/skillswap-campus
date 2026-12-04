import type { ComponentProps } from 'react';
import { Feedback } from '../Feedback';
import './CreativeFeedback.css';

export function CreativeFeedback(props: ComponentProps<typeof Feedback>) {
  return (
    <div className="creative-feedback">
      <Feedback {...props} />
    </div>
  );
}
