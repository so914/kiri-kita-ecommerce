export const inputClass = 'input';

export const buttonClass = 'btn w-full';

function AuthCard({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md bg-mist p-8 sm:p-10">
      <h1 className="heading text-3xl">{title}</h1>
      {subtitle ? <p className="mt-3 text-sm text-muted">{subtitle}</p> : null}
      <div className="mt-8 space-y-4">{children}</div>
    </div>
  );
}

export default AuthCard;
