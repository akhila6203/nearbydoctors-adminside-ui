export default function PageTitle({ action }) {
  return action ? <div className="mb-4 flex justify-end">{action}</div> : null;
}
