export default function ErrorBanner({ errors }) {
  if (!errors) return null;

  const list = Array.isArray(errors) ? errors : [errors];
  if (list.length === 0) return null;

  return (
    <div className="error-banner" role="alert">
      {list.length === 1 ? (
        <p>{list[0]}</p>
      ) : (
        <ul>
          {list.map((msg, i) => (
            <li key={i}>{msg}</li>
          ))}
        </ul>
      )}
    </div>
  );
}