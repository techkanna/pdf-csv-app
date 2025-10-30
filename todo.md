// Build a nested comment system: 
// You are given a sample JSON object representing blog comments. 
// Each comment can have multiple nested replies (replies may also have further replies).
// 
// 1. Display comments in a hierarchical (tree-like) structure.
// 2. Each comment has a "Like" button. When clicked, toggle the like state of that comment.
// 3. Show the total number of liked comments at the top of the page.
// 4. Allow users to add a new reply to any comment in the hierarchy. When a reply is added, it should appear immediately under that comment.
// 
// Sample JSON structure:
const comments = [
  {
    id: 1,
    user: "Alice",
    text: "This is a great post!",
    liked: false,
    replies: [
      {
        id: 2,
        user: "Bob",
        text: "Thanks, Alice!",
        liked: false,
        replies: []
      }
    ]
  },
  {
    id: 3,
    user: "Charlie",
    text: "I have a different opinion.",
    liked: false,
    replies: []
  }
];
//
// Requirements:
// - Design the component structure in React to display and manage these nested comments.
// - Clicking "Like" toggles the like state without mutating the original state.
// - Display the total number of liked comments dynamically.
// - Implement the "Add Reply" functionality for any comment level.
// 
// Bonus:
// - Optimize your solution to prevent unnecessary re-renders using React.memo or useCallback.
