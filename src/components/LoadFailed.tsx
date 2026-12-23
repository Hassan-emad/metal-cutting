import { Component, type ReactNode } from 'react';

/** The same message wherever a page or its content does not load. */
export const LoadFailed = ({ onRetry }: { onRetry: () => void }) => <div className="wrap block" role="alert"><p>This page did not load. Check your internet connection.</p><p className="ar" dir="rtl" lang="ar">الصفحة ماحملتش. اتأكد من النت وجرّب تاني.</p><button className="btn mt" onClick={onRetry}>Try again</button></div>;
/** Catches a page whose code did not load, for example when the site was updated while it was open. Reload gets the new version. */
export class PageGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <LoadFailed onRetry={() => location.reload()} /> : this.props.children; }
}
