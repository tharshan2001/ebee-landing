export default function Points({ items }: { items: { title: string; text: string }[] }) {
  return <ul className="points">{items.map((i) => <li key={i.title}><b>{i.title}</b>{i.text}</li>)}</ul>;
}
