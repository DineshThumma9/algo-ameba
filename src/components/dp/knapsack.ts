

/*

0/1 Knapsack DP:

1. Ones and Zeroes (https://leetcode.com/problems/ones-and-zeroes/)
   Problem: Given an array of binary strings `strs` and two integers `m` and `n`,
   return the size of the largest subset of `strs` such that there are at most
   `m` `'0'`s and `n` `'1'`s in the subset.
   - Input: `strs` (list of binary strings), `m` (max 0s), `n` (max 1s)
     (e.g., strs = ["10","0001","111001","1","0"], m = 5, n = 3)
   - Output: Integer (max subset size, e.g., 4 -> {"10","0001","1","0"})
   - Knapsack framing: 2D 0/1 Knapsack where each string `s` is an item with
     weight `(zeros(s), ones(s))` and value `1`, with capacities `(m, n)`.

2. Target Sum (https://leetcode.com/problems/target-sum/)
   Problem: Given an integer array `nums` and an integer `target`, build an
   expression by adding `'+'` or `'-'` before each integer in `nums` and
   evaluating it. Return the number of different expressions that evaluate to `target`.
   - Input: `nums` (non-negative integer array), `target` (integer)
     (e.g., nums = [1,1,1,1,1], target = 3)
   - Output: Integer (number of ways, e.g., 5)
   - Knapsack framing: Subset Sum (0/1 Knapsack counting ways).
     Split `nums` into `+` subset `P` and `-` subset `N`:
       `sum(P) - sum(N) = target` and `sum(P) + sum(N) = total`
       => `sum(P) = (total + target) // 2`
     Count subsets of `nums` that sum to `subset_sum`.
 If `abs(target) > total` or `(total + target) % 2 != 0`, return `0`.

3. Shopping Offers (https://leetcode.com/problems/shopping-offers/)
   Problem: You are given `price` (cost of each item `i`), `special` (list of
   bundle offers where `special[k] = [c_0, ..., c_{n-1}, offer_price]`), and
   `needs` (exact count of each item needed). Return the lowest price to buy
   exact `needs` (cannot buy more of any item than needed; offers can be reused).
   - Input: `price` (list[int]), `special` (list[list[int]]), `needs` (list[int])
     (e.g., price = [2,5], special = [[3,0,5],[1,2,10]], needs = [3,2])
   - Output: Integer (minimum cost, e.g., 14)
   - Knapsack framing: Multi-dimensional Unbounded Knapsack over state `tuple(needs)`.


4. Minimum Swaps To Make Sequences Increasing (https://leetcode.com/problems/minimum-swaps-to-make-sequences-increasing/)
   Problem: You are given two integer arrays of the same length `nums1` and `nums2`.
   In one operation, you can swap `nums1[i]` with `nums2[i]` at the same index `i`.
   Return the minimum number of operations needed to make both `nums1` and `nums2`
   strictly increasing. (Guaranteed that a valid sequence of swaps exists.)
   - Input: `nums1` (list[int]), `nums2` (list[int])
     (e.g., nums1 = [1,3,5,4], nums2 = [1,2,3,7])
   - Output: Integer (minimum swaps, e.g., 1 -> swap index 3 to get [1,3,5,7] and [1,2,3,4])

5. Best Team With No Conflicts (https://leetcode.com/problems/best-team-with-no-conflicts/)
   Problem: You want to choose a basketball team with the highest total score and
   no conflicts. Each player `i` has `scores[i]` and `ages[i]`. A conflict occurs
   if a strictly younger player has a strictly higher score than an older player
   (same-age players never conflict).
   - Input: `scores` (list[int]), `ages` (list[int])
     (e.g., scores = [1,3,5,10,15], ages = [1,2,3,4,5])
   - Output: Integer (maximum total score of a conflict-free team, e.g., 34)

6. Profitable Schemes (https://leetcode.com/problems/profitable-schemes/)
   Problem: You have `n` members and a list of crimes where the `i`-th crime requires
   `group[i]` members and yields `profit[i]` profit. Each member can join at most one
   crime. Return the number of subsets of crimes that use at most `n` members in total
   and generate at least `minProfit` profit, modulo `10^9 + 7`.
   - Input: `n` (int), `minProfit` (int), `group` (list[int]), `profit` (list[int])
     (e.g., n = 5, minProfit = 3, group = [2,2], profit = [2,3])
   - Output: Integer (number of valid schemes mod 10^9 + 7, e.g., 2)

*/