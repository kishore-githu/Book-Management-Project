import React from 'react';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Book } from '../../types/book';

interface BookCardProps {
  book: Book;
  onEdit: (book: Book) => void;
  onDelete: (id: number) => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
              {book.title}
            </h3>
            <p className="text-sm text-gray-600 mb-1">by {book.author}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
              <span>{book.genre}</span>
              <span>•</span>
              <span>{book.publishedYear}</span>
            </div>
            <div className="flex items-center">
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  book.status === 'Available'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {book.status}
              </span>
            </div>
          </div>
          <div className="flex space-x-2 ml-4">
            <button
              onClick={() => onEdit(book)}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit book"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(book.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete book"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookCard;