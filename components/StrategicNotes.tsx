
import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  Paperclip, 
  Plus, 
  Search, 
  Tag, 
  Clock, 
  User, 
  Lock, 
  MoreVertical, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  Send,
  Bold,
  Italic,
  List,
  Link,
  Trash2,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { ProductData, StrategicNote, Comment, Attachment, UserAccount } from '../types';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

interface StrategicNotesProps {
  product: ProductData;
  user: UserAccount;
}

const StrategicNotes: React.FC<StrategicNotesProps> = ({ product, user }) => {
  const [notes, setNotes] = useState<StrategicNote[]>([
    {
      id: 'n-1',
      productId: product.id,
      title: 'Q2 Raw Material Hedging Strategy',
      content: 'We have secured 60% of our coffee bean supply at a fixed price of $4.20/kg. This assumption shields the portfolio from the projected 12% market volatility in late May.',
      author: 'Arthur Sterling',
      timestamp: Date.now() - 86400000 * 3,
      category: 'Assumption',
      isLocked: true,
      tags: ['Sourcing', 'Risk-Mitigation'],
      attachments: [{ id: 'att-1', name: 'Hedging_Contract_v2.pdf', size: '1.4MB', type: 'PDF', url: '#', uploadedAt: Date.now() }],
      comments: [{ id: 'c-1', author: 'Sarah Miller', text: 'Does this cover the premium roast variant as well?', timestamp: Date.now() - 86400000 }]
    },
    {
      id: 'n-2',
      productId: product.id,
      title: 'Marketing Budget Reallocation',
      content: 'Shifted $15k from social display to influencer retention. Anticipated CAC improvement: 8.5%.',
      author: 'Mike Chen',
      timestamp: Date.now() - 3600000 * 5,
      category: 'Market Context',
      isLocked: false,
      tags: ['Marketing', 'LTV'],
      attachments: [],
      comments: []
    }
  ]);

  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0].id);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeNote = useMemo(() => notes.find(n => n.id === activeNoteId), [notes, activeNoteId]);

  const handleAddNote = (newNote: StrategicNote) => {
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setIsCreating(false);
  };

  const handleAddComment = (noteId: string, text: string) => {
    setNotes(prev => prev.map(n => {
      if (n.id !== noteId) return n;
      const newComment: Comment = {
        id: `comm-${Date.now()}`,
        author: user.name,
        text,
        timestamp: Date.now()
      };
      return { ...n, comments: [...n.comments, newComment] };
    }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 animate-in fade-in duration-700">
      
      {/* Sidebar: Notes List */}
      <div className="xl:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <BookOpen size={14} /> Strategic Journal
              </h3>
              <Button variant="ghost" size="xs" onClick={() => setIsCreating(true)} icon={<Plus size={14} />} />
           </div>
           
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Search assumptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
              />
           </div>

           <div className="space-y-3">
              {notes.map(note => (
                <div 
                  key={note.id}
                  onClick={() => { setActiveNoteId(note.id); setIsCreating(false); }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${activeNoteId === note.id ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                >
                   <div className="flex justify-between items-start mb-2">
                      <Badge color={note.category === 'Risk' ? 'rose' : 'indigo'} variant="soft">{note.category}</Badge>
                      {note.isLocked && <Lock size={12} className="text-slate-300" />}
                   </div>
                   <h4 className="text-xs font-black text-slate-900 line-clamp-1">{note.title}</h4>
                   <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase">
                         <User size={10} /> {note.author.split(' ')[0]}
                      </div>
                      <span className="text-[9px] text-slate-300 font-medium">{new Date(note.timestamp).toLocaleDateString()}</span>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group">
           <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                 <ShieldCheck className="text-emerald-400" size={18} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Published Integrity</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium italic">
                Notes linked to <span className="text-white font-bold">Published Baselines</span> are locked to ensure the audit trail matches the system of record.
              </p>
           </div>
           <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="xl:col-span-3">
         {isCreating ? (
           <NoteEditor 
             user={user} 
             onCancel={() => setIsCreating(false)} 
             onSave={handleAddNote} 
             productId={product.id}
           />
         ) : activeNote ? (
           <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              {/* Detailed Note Card */}
              <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-xl space-y-8 relative overflow-hidden">
                 {activeNote.isLocked && (
                    <div className="absolute top-0 right-0 p-12 pointer-events-none opacity-5">
                       <ShieldCheck size={200} />
                    </div>
                 )}
                 <div className="flex justify-between items-start border-b border-slate-100 pb-8 relative z-10">
                    <div className="space-y-2">
                       <div className="flex items-center gap-3">
                          <Badge color="indigo" variant="solid">{activeNote.category}</Badge>
                          {activeNote.isLocked && <Badge color="slate" variant="outline">Locked Snapshot</Badge>}
                       </div>
                       <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">{activeNote.title}</h2>
                       <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          <span className="flex items-center gap-1.5"><User size={12} className="text-indigo-600" /> {activeNote.author}</span>
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                          <span className="flex items-center gap-1.5"><Clock size={12} /> {new Date(activeNote.timestamp).toLocaleString()}</span>
                       </div>
                    </div>
                    <button className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 transition-all">
                       <MoreVertical size={20} />
                    </button>
                 </div>

                 <div className="relative z-10">
                    <p className="text-xl font-medium text-slate-700 leading-relaxed max-w-4xl italic">
                       "{activeNote.content}"
                    </p>
                 </div>

                 {/* Attachments Section */}
                 {activeNote.attachments.length > 0 && (
                   <div className="space-y-4 pt-8 border-t border-slate-100 relative z-10">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source Artifacts</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {activeNote.attachments.map(att => (
                           <div key={att.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200 group hover:border-indigo-500 transition-all">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                                    <FileText size={18} />
                                 </div>
                                 <div>
                                    <p className="text-xs font-black text-slate-900">{att.name}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">{att.type} • {att.size}</p>
                                 </div>
                              </div>
                              <button className="p-2 text-slate-300 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100">
                                 <ChevronRight size={20} />
                              </button>
                           </div>
                         ))}
                      </div>
                   </div>
                 )}

                 {/* Tags */}
                 <div className="flex gap-2 relative z-10">
                    {activeNote.tags.map(tag => (
                       <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5">
                          <Tag size={10} /> {tag}
                       </span>
                    ))}
                 </div>
              </div>

              {/* Threaded Discussion Area */}
              <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8">
                 <div className="flex items-center gap-3 border-b border-slate-100 pb-6">
                    <MessageSquare size={20} className="text-indigo-600" />
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Team Discussion</h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{activeNote.comments.length}</span>
                 </div>

                 <div className="space-y-6">
                    {activeNote.comments.length === 0 && (
                       <div className="text-center py-12 space-y-3">
                          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                             <MessageSquare size={24} />
                          </div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No context added by the team yet.</p>
                       </div>
                    )}
                    {activeNote.comments.map(comment => (
                       <div key={comment.id} className="flex gap-4 group">
                          <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600 shrink-0 border border-indigo-100">
                             {comment.author.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1 space-y-2">
                             <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-slate-900">{comment.author}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase">{new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             </div>
                             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-700 font-medium">
                                {comment.text}
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>

                 {/* Comment Input */}
                 <CommentInput onSend={(text) => handleAddComment(activeNote.id, text)} />
              </div>
           </div>
         ) : (
           <div className="h-96 flex flex-col items-center justify-center bg-white rounded-[48px] border-2 border-dashed border-slate-200 text-slate-400">
              <BookOpen size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-black uppercase tracking-widest">Select a strategic journal entry</p>
           </div>
         )}
      </div>
    </div>
  );
};

interface EditorProps {
  user: UserAccount;
  productId: string;
  onCancel: () => void;
  onSave: (note: StrategicNote) => void;
}

const NoteEditor: React.FC<EditorProps> = ({ user, productId, onCancel, onSave }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<StrategicNote['category']>('Assumption');
  const [tags, setTags] = useState('');

  const handleSave = () => {
    if (!title || !content) return;
    const newNote: StrategicNote = {
      id: `n-${Date.now()}`,
      productId,
      title,
      content,
      author: user.name,
      timestamp: Date.now(),
      category,
      isLocked: false,
      attachments: [],
      comments: [],
      tags: tags.split(',').map(t => t.trim()).filter(t => t !== '')
    };
    onSave(newNote);
  };

  return (
    <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-xl space-y-8 animate-in slide-in-from-right-4 duration-500">
       <div className="flex justify-between items-center pb-8 border-b border-slate-100">
          <div>
             <h3 className="text-2xl font-black tracking-tight">Compose Strategic Entry</h3>
             <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Capture context and assumptions for board review.</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-50 rounded-xl transition-all">
             <AlertCircle size={24} className="rotate-45 text-slate-300" />
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-2">Title</label>
             <input 
               type="text" 
               value={title}
               onChange={(e) => setTitle(e.target.value)}
               className="w-full px-6 py-3 bg-slate-50 border border-slate-200 rounded-[20px] text-sm font-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
               placeholder="e.g. Q4 Logistics Assumption"
             />
          </div>
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-2">Category</label>
             <select 
               value={category}
               onChange={(e) => setCategory(e.target.value as any)}
               className="w-full px-6 py-3 bg-slate-50 border border-slate-200 rounded-[20px] text-sm font-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 appearance-none"
             >
                <option value="Assumption">Operational Assumption</option>
                <option value="Risk">Portfolio Risk</option>
                <option value="Market Context">External Market Context</option>
                <option value="Internal Policy">Corporate Policy Link</option>
             </select>
          </div>
       </div>

       <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry Body</label>
             <div className="flex gap-3 text-slate-400">
                <Bold size={14} className="hover:text-indigo-600 cursor-pointer" />
                <Italic size={14} className="hover:text-indigo-600 cursor-pointer" />
                <List size={14} className="hover:text-indigo-600 cursor-pointer" />
                <Link size={14} className="hover:text-indigo-600 cursor-pointer" />
             </div>
          </div>
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-48 px-6 py-5 bg-slate-50 border border-slate-200 rounded-[32px] text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/5 leading-relaxed"
            placeholder="Document the 'why' behind the numbers..."
          />
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-2">Tags (comma separated)</label>
             <div className="relative">
                <Tag size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 bg-slate-50 border border-slate-200 rounded-[20px] text-sm font-bold focus:outline-none"
                  placeholder="sourcing, q4-plan, inflation"
                />
             </div>
          </div>
          <div className="flex justify-end gap-3">
             <Button variant="outline" onClick={onCancel}>Discard</Button>
             <Button variant="primary" onClick={handleSave} icon={<Send size={16} />}>Commit Entry</Button>
          </div>
       </div>
    </div>
  );
};

const CommentInput: React.FC<{ onSend: (text: string) => void }> = ({ onSend }) => {
  const [text, setText] = useState('');
  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  return (
    <div className="relative group">
       <input 
          type="text" 
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a team response or mention @finance..."
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-6 pr-16 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all"
       />
       <button 
          onClick={handleSend}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
       >
          <Send size={18} />
       </button>
    </div>
  );
};

export default StrategicNotes;
