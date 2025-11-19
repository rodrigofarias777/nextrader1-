
'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { DailyNote } from '@/types/trading';
import { Plus, Edit, BookOpen } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

export default function JournalPage() {
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<DailyNote | null>(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const data = await api.get<DailyNote[]>('/daily-notes');
      setNotes(data);
    } catch (error) {
      toast.error('Erro ao carregar notas');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingNote) {
        await api.put(`/daily-notes?id=${editingNote.id}`, data);
        toast.success('Nota atualizada com sucesso!');
      } else {
        await api.post('/daily-notes', data);
        toast.success('Nota criada com sucesso!');
      }
      setDialogOpen(false);
      reset();
      setEditingNote(null);
      fetchNotes();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao salvar nota');
    }
  };

  const handleEdit = (note: DailyNote) => {
    setEditingNote(note);
    setValue('note_date', note.note_date?.split('T')[0]);
    setValue('market_conditions', note.market_conditions);
    setValue('emotional_state', note.emotional_state);
    setValue('lessons_learned', note.lessons_learned);
    setValue('strategies_tested', note.strategies_tested);
    setValue('general_notes', note.general_notes);
    setValue('mood_rating', note.mood_rating);
    setDialogOpen(true);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Diário de Trading</h2>
            <p className="text-muted-foreground">Registre suas reflexões e aprendizados</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) {
              reset();
              setEditingNote(null);
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Nota
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingNote ? 'Editar Nota' : 'Nova Nota'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="note_date">Data</Label>
                  <Input type="date" {...register('note_date', { required: true })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="market_conditions">Condições do Mercado</Label>
                  <Textarea {...register('market_conditions')} rows={3} placeholder="Como estava o mercado hoje?" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emotional_state">Estado Emocional</Label>
                  <Input {...register('emotional_state')} placeholder="Como você se sentiu durante as operações?" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mood_rating">Avaliação do Humor (1-5)</Label>
                  <Input type="number" min="1" max="5" {...register('mood_rating')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="strategies_tested">Estratégias Testadas</Label>
                  <Textarea {...register('strategies_tested')} rows={3} placeholder="Quais estratégias você testou?" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lessons_learned">Lições Aprendidas</Label>
                  <Textarea {...register('lessons_learned')} rows={3} placeholder="O que você aprendeu hoje?" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="general_notes">Notas Gerais</Label>
                  <Textarea {...register('general_notes')} rows={4} placeholder="Outras observações..." />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingNote ? 'Atualizar' : 'Criar'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : notes.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">Nenhuma nota encontrada. Comece seu diário hoje!</p>
              </CardContent>
            </Card>
          ) : (
            notes.map((note) => (
              <Card key={note.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <CardTitle>{formatDate(note.note_date)}</CardTitle>
                    </div>
                    <Button variant="outline" size="icon" onClick={() => handleEdit(note)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {note.market_conditions && (
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Condições do Mercado</h4>
                      <p className="text-sm text-muted-foreground">{note.market_conditions}</p>
                    </div>
                  )}

                  {note.emotional_state && (
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Estado Emocional</h4>
                      <p className="text-sm text-muted-foreground">{note.emotional_state}</p>
                    </div>
                  )}

                  {note.strategies_tested && (
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Estratégias Testadas</h4>
                      <p className="text-sm text-muted-foreground">{note.strategies_tested}</p>
                    </div>
                  )}

                  {note.lessons_learned && (
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Lições Aprendidas</h4>
                      <p className="text-sm text-muted-foreground">{note.lessons_learned}</p>
                    </div>
                  )}

                  {note.general_notes && (
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Notas Gerais</h4>
                      <p className="text-sm text-muted-foreground">{note.general_notes}</p>
                    </div>
                  )}

                  {note.mood_rating && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Humor:</span>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 w-2 rounded-full ${i < note.mood_rating! ? 'bg-primary' : 'bg-muted'}`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
