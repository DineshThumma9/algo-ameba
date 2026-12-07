import type { CSSProperties } from 'react';
import type { DpCellStatus, DpMemoNode } from './dpConfig';

/** Shared visual mapping for every DP cell state. */
export const getCellVizStyle = (status: DpCellStatus): CSSProperties => {
  switch (status) {
    case 'active':
      return {
        background: 'var(--viz-bar-checking-bg)',
        color: 'var(--viz-bar-checking-text)',
        borderColor: 'var(--viz-bar-checking-bg)',
      };
    case 'dependency':
      return {
        background: 'var(--viz-bar-comparing-bg)',
        color: 'var(--viz-bar-comparing-text)',
        borderColor: 'var(--viz-bar-comparing-bg)',
      };
    case 'computed':
      return {
        background: 'var(--viz-bar-sorted-bg)',
        color: 'var(--viz-bar-sorted-text)',
        borderColor: 'var(--viz-bar-sorted-bg)',
      };
    case 'base':
      return {
        background: 'var(--viz-bar-placed-bg)',
        color: 'var(--viz-bar-placed-text)',
        borderColor: 'var(--viz-bar-placed-bg)',
      };
    case 'cache-hit':
      return {
        background: 'var(--viz-bar-splitting-bg)',
        color: 'var(--viz-bar-splitting-text)',
        borderColor: 'var(--viz-bar-splitting-bg)',
      };
    case 'answer':
      return {
        background: 'var(--viz-search-found-bg)',
        color: 'var(--viz-search-found-text)',
        borderColor: 'var(--viz-bar-checking-bg)',
        boxShadow: 'inset 0 0 0 2px var(--viz-bar-checking-bg)',
      };
    case 'discarded':
      return {
        background: 'var(--viz-search-discard-bg)',
        color: 'var(--viz-search-discard-text)',
        borderColor: 'var(--viz-canvas-border)',
      };
    default:
      return {
        background: 'var(--viz-bar-default-bg)',
        color: 'var(--viz-bar-default-text)',
        borderColor: 'var(--viz-item-border)',
      };
  }
};

/** Shared visual mapping for top-down memo call nodes. */
export const getMemoNodeVizStyle = (
  status: DpMemoNode['status']
): CSSProperties => {
  switch (status) {
    case 'active':
      return {
        background: 'var(--viz-bar-checking-bg)',
        color: 'var(--viz-bar-checking-text)',
        borderColor: 'var(--viz-bar-checking-bg)',
      };
    case 'cache-hit':
      return {
        background: 'var(--viz-bar-splitting-bg)',
        color: 'var(--viz-bar-splitting-text)',
        borderColor: 'var(--viz-bar-splitting-bg)',
      };
    case 'base':
      return {
        background: 'var(--viz-bar-placed-bg)',
        color: 'var(--viz-bar-placed-text)',
        borderColor: 'var(--viz-bar-placed-bg)',
      };
    case 'exceeded':
      return {
        background: 'var(--viz-bar-swapping-bg)',
        color: 'var(--viz-bar-swapping-text)',
        borderColor: 'var(--viz-bar-swapping-bg)',
      };
    case 'resolved':
      return {
        background: 'var(--viz-bar-sorted-bg)',
        color: 'var(--viz-bar-sorted-text)',
        borderColor: 'var(--viz-bar-sorted-bg)',
      };
  }
};
