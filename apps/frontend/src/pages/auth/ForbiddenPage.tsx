import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export function ForbiddenPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-sm font-semibold uppercase text-rose-600">403</p>
        <h1 className="mt-2 text-3xl font-bold dark:text-white">
          Access forbidden
        </h1>
        <p className="mt-2 text-slate-500">
          Your role cannot access this route.
        </p>
        <Button className="mt-6">
          <Link to="/">Return to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
