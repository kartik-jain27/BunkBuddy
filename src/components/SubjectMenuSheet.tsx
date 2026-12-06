import type { SubjectWithCounts } from '../db/types';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';

interface SubjectMenuSheetProps {
  subject: SubjectWithCounts | null;
  onClose: () => void;
  onUndo: (subjectId: string) => void;
  onEdit: (subject: SubjectWithCounts) => void;
}

export function SubjectMenuSheet({ subject, onClose, onUndo, onEdit }: SubjectMenuSheetProps) {
  return (
    <BottomSheet visible={subject !== null} onClose={onClose} title={subject?.name ?? ''}>
      {subject ? (
        <>
          <Button label="Undo last mark" variant="secondary" onPress={() => { onClose(); onUndo(subject.id); }} />
          <Button label="Edit attended / occurred" onPress={() => { onClose(); onEdit(subject); }} />
        </>
      ) : null}
    </BottomSheet>
  );
}
