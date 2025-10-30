import { useState } from "react";

type CommentT = {
    id: number;
    user: string;
    text: string;
    liked: boolean;
    replies: CommentT[]
}

const comments:CommentT[] = [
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
        replies: [
          {
            id: 4,
            user: "Kanna",
            text: "I have a doubt",
            liked: false,
            replies: []
          }
        ]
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


export const App = () =>{
  const [count, setCount] = useState(0)
  return <div>
    total : {count}
    {comments.map((comment)=>{
      return <Comment key={comment.id} comment={comment} setCount={setCount} />
    })}
  </div>
}

type CommentPropsT = {
  comment:CommentT, 
  setCount: React.Dispatch<React.SetStateAction<number>>
}

const Comment:React.FC<CommentPropsT> = ({comment, setCount}) =>{
  const [liked, setLiked]=useState(comment.liked);
  const [replies, setReplies]=useState(comment.replies);
  const [commentText, setCommentText] = useState('')
  const handleLikeClick = () =>{
    if(liked) return;
    setLiked(true)
    setCount(prev=>++prev)
  }

  const handleSubmit = (e:React.FormEvent) =>{
    e.preventDefault()

    const newComment:CommentT = {
      id: Date.now(),
      user: 'senthil',
      liked: false,
      text: commentText,
      replies: []
    }

    setReplies([...replies, newComment])
    setCommentText('')
  }
  
  return <div className="pl-8 border m-1">
    name: {comment.user}
    <br/>
    text: {comment.text}
    <br />
    liked: {liked ? 'yes': 'no'}
    <button className="ml-3" onClick={handleLikeClick}>Like</button>
    <br />
    <br />
    Replay: <form onSubmit={handleSubmit}><input type="text" required value={commentText} onChange={(e)=>setCommentText(e.target.value)} className="border" /> <button>Submit</button></form> 
    {replies.map((comment)=>{
      return <Comment key={comment.id} comment={comment} setCount={setCount} />
    })}
  </div>
}