export default function Image({ alt = "", ...props }) {
  return <img alt={alt} {...props} />;
}
