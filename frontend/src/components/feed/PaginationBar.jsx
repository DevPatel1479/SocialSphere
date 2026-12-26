import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../common/Button.jsx';

export const PaginationBar = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalItems === 0 || pagination.totalPages <= 1) {
    return null;
  }

  const { page, totalPages, totalItems, hasPrevPage, hasNextPage } = pagination;

  return (
    <div className="card pagination" role="navigation" aria-label="Feed pagination">
      <span className="pagination__info">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> · {totalItems}{' '}
        {totalItems === 1 ? 'post' : 'posts'}
      </span>

      <div className="pagination__controls">
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          Prev
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
};
