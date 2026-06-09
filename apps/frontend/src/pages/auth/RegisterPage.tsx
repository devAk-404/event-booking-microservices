import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { TextField } from '../../components/forms/TextField';
import { useAuth } from '../../context/AuthContext';
import { AuthFrame } from './LoginPage';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await register(values);
    navigate('/', { replace: true });
  });

  return (
    <AuthFrame
      title="Create account"
      subtitle="Register with the role that matches your event workflow."
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <TextField
          label="Name"
          {...form.register('name')}
          error={form.formState.errors.name?.message}
        />
        <TextField
          label="Email"
          type="email"
          {...form.register('email')}
          error={form.formState.errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          {...form.register('password')}
          error={form.formState.errors.password?.message}
        />
        <Button
          className="w-full"
          type="submit"
          disabled={form.formState.isSubmitting}
        >
          <UserPlus className="size-4" />
          Create account
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Already registered?{' '}
        <Link className="font-semibold text-blue-600" to="/login">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}
