import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { User, Mail, Lock, MapPin, Phone, Home } from 'lucide-react';
import { motion } from 'motion/react';

export function Signup() {
  const navigate = useNavigate();
  const { signup, currentUser } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format';
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!phone.trim()) newErrors.phone = 'Phone is required';
    if (!address.trim()) newErrors.address = 'Address is required';
    if (!/^\d{5}$/.test(zipCode)) newErrors.zipCode = 'Invalid zip code';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      await signup(name, email, password, zipCode, phone, address, city, state);
      navigate('/');
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to create account' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="mb-2">Create Account</h1>
          <p className="text-muted-foreground">Join RentKaro and start sharing</p>
        </div>

        <div className="bg-card p-8 rounded-2xl border border-border">
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.general && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                {errors.general}
              </div>
            )}

            <Input
              type="text"
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChange={e => setName(e.target.value)}
              icon={<User className="w-5 h-5" />}
              error={errors.name}
              required
            />

            <Input
              type="email"
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
              error={errors.email}
              required
            />

            <Input
              type="tel"
              label="Phone"
              placeholder="(555) 123-4567"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              icon={<Phone className="w-5 h-5" />}
              error={errors.phone}
              required
            />

            <Input
              type="text"
              label="Address"
              placeholder="123 Main Street"
              value={address}
              onChange={e => setAddress(e.target.value)}
              icon={<Home className="w-5 h-5" />}
              error={errors.address}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                type="text"
                label="City"
                placeholder="San Francisco"
                value={city}
                onChange={e => setCity(e.target.value)}
              />
              <Input
                type="text"
                label="State"
                placeholder="CA"
                value={state}
                onChange={e => setState(e.target.value)}
                maxLength={2}
              />
            </div>

            <Input
              type="text"
              label="Zip Code"
              placeholder="94102"
              value={zipCode}
              onChange={e => setZipCode(e.target.value)}
              icon={<MapPin className="w-5 h-5" />}
              error={errors.zipCode}
              maxLength={5}
              required
            />

            <Input
              type="password"
              label="Password"
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
              error={errors.password}
              required
            />

            <Input
              type="password"
              label="Confirm Password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
              error={errors.confirmPassword}
              required
            />

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
