import { StudyPlannerData } from '../types/study';
import { getRelativeDateString } from '../utils/dateUtils';

export function createSampleData(): StudyPlannerData {
  const nowIso = new Date().toISOString();

  const subjects = [
    {
      id: 'subj-cs201',
      name: 'Data Structures & Algorithms',
      createdAt: nowIso,
    },
    {
      id: 'subj-math204',
      name: 'Linear Algebra',
      createdAt: nowIso,
    },
    {
      id: 'subj-phys110',
      name: 'Modern Physics',
      createdAt: nowIso,
    },
    {
      id: 'subj-eng105',
      name: 'Academic Writing & Rhetoric',
      createdAt: nowIso,
    },
    {
      id: 'subj-db302',
      name: 'Database Systems',
      createdAt: nowIso,
    },
  ];

  const tasks = [
    {
      id: 'task-101',
      title: 'Implement AVL Tree Rotations & Unit Tests',
      subjectId: 'subj-cs201',
      description:
        'Complete left-right and right-left rotation balancing methods in the binary search tree module and verify time complexity with benchmark tests.',
      dueDate: getRelativeDateString(0),
      priority: 'High' as const,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-102',
      title: 'Solve Eigenvalues & Diagonalization Problem Set 4',
      subjectId: 'subj-math204',
      description:
        'Work through problems 1–12 from Chapter 5 covering characteristic polynomials, eigenspaces, and symmetric matrix orthogonalization.',
      dueDate: getRelativeDateString(1),
      priority: 'High' as const,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-103',
      title: 'Write Literature Review Outline on Urban Sustainability',
      subjectId: 'subj-eng105',
      description:
        'Synthesize 6 peer-reviewed journal articles into a structured 2-page outline with thesis statement and APA 7th citations.',
      dueDate: getRelativeDateString(3),
      priority: 'Medium' as const,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-104',
      title: 'Normalize Library Schema to BCNF & Write SQL Queries',
      subjectId: 'subj-db302',
      description:
        'Identify functional dependencies in the starter ER diagram, decompose tables into Boyce-Codd Normal Form, and test join queries.',
      dueDate: getRelativeDateString(5),
      priority: 'Medium' as const,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-105',
      title: 'Review Quantum Tunneling Lecture Notes & Flashcards',
      subjectId: 'subj-phys110',
      description:
        'Summarize wave function boundary conditions at finite potential barriers and work through two practice numerical derivations.',
      dueDate: getRelativeDateString(7),
      priority: 'Low' as const,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-106',
      title: 'Complete Graph Traversal Lab (BFS & DFS)',
      subjectId: 'subj-cs201',
      description:
        'Implemented breadth-first shortest path finder and cycle detection using depth-first search with adjacency list representation.',
      dueDate: getRelativeDateString(-2),
      priority: 'High' as const,
      completed: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-107',
      title: 'Submit Vector Spaces & Basis Quiz Prep',
      subjectId: 'subj-math204',
      description:
        'Reviewed linear independence proofs, rank-nullity theorem examples, and completed the practice quiz with 95% accuracy.',
      dueDate: getRelativeDateString(-1),
      priority: 'Medium' as const,
      completed: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-108',
      title: 'Draft Peer Critique for Essay Workshop',
      subjectId: 'subj-eng105',
      description:
        'Provided structured feedback on argument clarity, evidence integration, and transition paragraphs for two classmates.',
      dueDate: getRelativeDateString(-3),
      priority: 'Low' as const,
      completed: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return { subjects, tasks };
}
