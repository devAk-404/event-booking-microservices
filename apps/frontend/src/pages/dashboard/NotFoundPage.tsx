import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-sm font-semibold uppercase text-blue-600">404</p>
        <h1 className="mt-2 text-3xl font-bold dark:text-white">
          Page not found
        </h1>
        <p className="mt-2 text-slate-500">
          The route does not exist in this console.
        </p>
        <Button className="mt-6">
          <Link to="/">Return to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
