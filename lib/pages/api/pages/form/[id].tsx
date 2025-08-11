import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabase';

type Block = { type: string; label: string; id: string; options?: string[] };

export default function PublicForm() {
  const router = useRouter();
  const { id } = router.query;
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: form } = await supabase.from('forms').select('title').eq('id', id).single();
      if (form) setTitle(form.title);
      const { data: fb } = await supabase.from('form_blocks').select('block').eq('form_id', id).order('order_index', { ascending: true });
      setBlocks((fb || []).map((r: any) => r.block as Block));
    })();
  }, [id]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const answers: Record<string, any> = {};
    blocks.forEach(b => { answers[b.id] = formData.get(b.id); });
    await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formId: id, answers }) });
    alert('Thanks! Your response was recorded.');
  }

  if (!id) return null;

  return (
    <main style={{ maxWidth: 600, margin: '40px auto', padding: 16 }}>
      <h1>{title || 'Untitled form'}</h1>
      <form onSubmit={submit}>
        {blocks.map(block => (
          <div key={block.id} style={{ marginTop: 16 }}>
            <label>{block.label}</label><br/>
            {block.type === 'short_text' && <input name={block.id} required />}
            {block.type === 'long_text' && <textarea name={block.id} required rows={4} />}
            {block.type === 'single' && (block.options||[]).map(opt => (
              <label key={opt} style={{ display:'block' }}>
                <input type="radio" name={block.id} value={opt} required /> {opt}
              </label>
            ))}
            {block.type === 'multi' && (block.options||[]).map(opt => (
              <label key={opt} style={{ display:'block' }}>
                <input type="checkbox" name={block.id} value={opt} /> {opt}
              </label>
            ))}
            {block.type === 'dropdown' && (
              <select name={block.id} required>
                {(block.options||[]).map(opt => <option key={opt}>{opt}</option>)}
              </select>
            )}
            {block.type === 'date' && <input type="date" name={block.id} required />}
            {block.type === 'file' && <input type="file" name={block.id} />}
          </div>
        ))}
        <button style={{ marginTop: 24 }} type="submit">Submit</button>
      </form>
      <footer style={{ marginTop: 24, opacity: 0.7 }}>Made with YourBrand — Unlimited responses, free</footer>
    </main>
  );
}
