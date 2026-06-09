import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export function UnauthorizedPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-6 dark:bg-slate-950">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase text-blue-600">401</p>
        <h1 className="mt-2 text-3xl font-bold dark:text-white">
          Authentication required
        </h1>
        <p className="mt-2 text-slate-500">
          Please sign in with a valid session to continue.
        </p>
        <Button className="mt-6">
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
