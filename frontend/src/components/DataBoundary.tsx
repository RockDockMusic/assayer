'use client';

import { Component, ReactNode } from 'react';
import { ErrorState } from './states';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

// Scoped error boundary so a failed read in the data section never takes
// down the whole page.
export class DataBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <div className="surface">
          <ErrorState
            message="Something went wrong while rendering this section. The rest of the page is unaffected."
            onRetry={this.reset}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
