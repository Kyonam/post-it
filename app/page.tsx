"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  X, Plus, Pencil, Trash2, Check, RotateCcw,
  Filter, ChevronDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  TouchSensor
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const POST_IT_COLORS = [
  "bg-yellow-200 hover:bg-yellow-300",
  "bg-pink-200 hover:bg-pink-300",
  "bg-green-200 hover:bg-green-300",
];

const CATEGORIES = ["할 일", "아이디어", "기타"];

interface Note {
  id: number;
  text: string;
  color: string;
  rotation: number;
  createdAt: number;
  category: string;
}

const formatDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false
  };
  return new Intl.DateTimeFormat('ko-KR', options).format(date);
};

function PostItNote({
  note,
  onDelete,
  onUpdate
}: {
  note: Note,
  onDelete: (id: number) => void,
  onUpdate: (id: number, newText: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(note.text ?? "");
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: note.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    setTimeout(() => {
      onDelete(note.id);
    }, 300); // Wait for animation to finish
  };

  const handleSave = () => {
    if (editedText.trim() !== "") {
      onUpdate(note.id, editedText);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedText(note.text ?? "");
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`h-full ${isDragging ? 'opacity-50' : ''}`}
      {...attributes}
      {...listeners}
    >
      <Card
        className={`relative ${note.color} border-none shadow-md aspect-square flex flex-col
        ${isDeleting ? 'animate-out zoom-out-95 fade-out duration-300' : 'animate-in zoom-in-50 spin-in-3 duration-300'}
        ease-in-out transition-all hover:scale-105 hover:shadow-xl hover:-translate-y-1 hover:z-10 group h-full cursor-grab active:cursor-grabbing`}
        style={{ transform: !isDragging ? `rotate(${note.rotation}deg)` : undefined }}
      >
        {isEditing ? (
          <div
            className="flex flex-col h-full p-4 gap-2 cursor-default"
            onPointerDown={(e) => e.stopPropagation()} // Prevent drag while editing
            onKeyDown={(e) => e.stopPropagation()}
          >
            <Textarea
              value={editedText ?? ""}
              onChange={(e) => setEditedText(e.target.value)}
              className="flex-1 bg-transparent border-none resize-none focus-visible:ring-0 focus-visible:ring-offset-0 font-handwriting text-lg text-center"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-white/50" onClick={handleCancel}>
                <RotateCcw className="h-4 w-4 text-gray-600" />
              </Button>
              <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-white/50" onClick={handleSave}>
                <Check className="h-4 w-4 text-green-600" />
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div
              className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20"
              onPointerDown={(e) => e.stopPropagation()} // Prevent dragging from buttons
            >
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 hover:bg-white/30 text-black/40 hover:text-black"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditedText(note.text ?? "");
                  setIsEditing(true);
                }}
                aria-label="Edit note"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 hover:bg-white/30 text-black/40 hover:text-red-600"
                onClick={handleDelete}
                aria-label="Delete note"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <CardContent className="p-6 flex-1 flex flex-col items-center justify-center text-center w-full overflow-hidden pointer-events-none">
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/40 text-[10px] text-neutral-600 font-sans font-medium">
                {note.category}
              </div>
              <p className="text-lg font-medium text-neutral-800 font-handwriting break-words w-full flex-grow flex items-center justify-center line-clamp-[8]">
                {note.text}
              </p>
              <p className="text-xs text-neutral-500/60 font-sans mt-2 self-end w-full text-right">
                {formatDate(note.createdAt)}
              </p>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [filterCategory, setFilterCategory] = useState("전체");
  const [newNoteCategory, setNewNoteCategory] = useState("기타");

  useEffect(() => {
    // Load notes
    const savedNotes = localStorage.getItem("post-it-notes");
    if (savedNotes) {
      try {
        const parsedNotes = JSON.parse(savedNotes);
        // Ensure all notes have a category
        const notesWithCategory = parsedNotes.map((note: any) => ({
          ...note,
          category: note.category || "기타"
        }));
        setNotes(notesWithCategory);
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }

    // Load dark mode preference
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
    }

    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("post-it-notes", JSON.stringify(notes));
    }
  }, [notes, isClient]);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addNote = () => {
    if (inputValue.trim() === "") return;

    const randomColor = POST_IT_COLORS[Math.floor(Math.random() * POST_IT_COLORS.length)];
    const randomRotation = Math.random() * 6 - 3; // -3 to +3 degrees

    const newNote: Note = {
      id: Date.now(),
      text: inputValue,
      color: randomColor,
      rotation: randomRotation,
      createdAt: Date.now(),
      category: newNoteCategory,
    };

    setNotes([...notes, newNote]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      addNote();
    }
  };

  const deleteNote = (id: number) => {
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
  };

  const updateNote = (id: number, newText: string) => {
    setNotes((prevNotes) => prevNotes.map(note =>
      note.id === id ? { ...note, text: newText } : note
    ));
  };


  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      // If filtering is active, we need to be careful with reordering.
      // For simplicity in this demo, we only reorder if showing "전체".
      if (filterCategory !== "전체") return;

      setNotes((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const filteredNotes = filterCategory === "전체"
    ? notes
    : notes.filter(note => note.category === filterCategory);

  if (!isClient) {
    return (
      <main className="min-h-screen bg-neutral-100 dark:bg-neutral-900 p-8 transition-colors duration-300">
        <div className="max-w-4xl mx-auto relative">
          <div className="absolute top-0 right-0 gap-2 flex">
            <Button variant="ghost" size="icon" disabled>
              <div className="w-5 h-5 rounded-full bg-neutral-300" />
            </Button>
          </div>
          <h1 className="text-4xl font-bold text-center mb-8 text-neutral-800 dark:text-neutral-100">
            Post-it Board
          </h1>
          <div className="flex gap-2 max-w-md mx-auto mb-12">
            <Input
              className="flex-1 bg-white dark:bg-neutral-800 dark:text-white dark:border-neutral-700"
              placeholder="메모를 입력하세요..."
              disabled
              value=""
              readOnly
            />
            <Button disabled><Plus className="w-4 h-4 mr-2" />추가</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-100 dark:bg-neutral-900 p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto relative">
        <div className="absolute top-0 right-0 flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 dark:bg-neutral-800 dark:text-white dark:border-neutral-700">
                <Filter className="w-4 h-4" />
                {filterCategory}
                <ChevronDown className="w-4 h-4 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>카테고리 필터</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setFilterCategory("전체")}>
                전체 보기
              </DropdownMenuItem>
              {CATEGORIES.map((cat) => (
                <DropdownMenuItem key={cat} onClick={() => setFilterCategory(cat)}>
                  {cat}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800"
          >
            {isDarkMode ? (
              <span className="text-xl">☀️</span>
            ) : (
              <span className="text-xl">🌙</span>
            )}
          </Button>
        </div>

        <h1 className="text-4xl font-bold text-center mb-8 text-neutral-800 dark:text-neutral-100">
          Post-it Board
        </h1>

        <div className="flex flex-col gap-4 max-w-md mx-auto mb-12">
          <div className="flex gap-2 w-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-[100px] justify-between dark:bg-neutral-800 dark:text-white dark:border-neutral-700">
                  {newNoteCategory}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>카테고리 선택</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {CATEGORIES.map((cat) => (
                  <DropdownMenuItem key={cat} onClick={() => setNewNoteCategory(cat)}>
                    {cat}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Input
              type="text"
              placeholder="메모를 입력하세요..."
              value={inputValue ?? ""}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-white dark:bg-neutral-800 dark:text-white dark:border-neutral-700"
            />
            <Button onClick={addNote}>
              <Plus className="w-4 h-4 mr-2" />
              추가
            </Button>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredNotes.map(n => n.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredNotes.map((note) => (
                <PostItNote
                  key={note.id}
                  note={note}
                  onDelete={deleteNote}
                  onUpdate={updateNote}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {filteredNotes.length === 0 && (
          <div className="text-center text-neutral-400 dark:text-neutral-500 mt-12">
            {filterCategory === "전체" ? (
              <p>메모가 없습니다. 새로운 메모를 추가해보세요!</p>
            ) : (
              <p>"{filterCategory}" 카테고리에 해당하는 메모가 없습니다.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
