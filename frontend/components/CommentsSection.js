import { View, Text } from "react-native";
import { Button, TextInput } from "react-native-paper";
import CommentItem from "./CommentItem";

const CommentsSection = ({ comment, setComment, replyTo, setReplyTo, handleAddComment, comments, user, editingId, setEditingId, editText, setEditText, handleEditComment, handleDeleteComment }) => {
    return (
        <>
            <View style={{marginBottom: 12}}>
                <Text style={{fontSize: 18, marginTop: 12, marginBottom: 6}}>Comments</Text>
                <TextInput
                    label={replyTo ? `Replying to comment ${replyTo}` : 'Add a comment'}
                    value={comment}
                    onChangeText={setComment}
                    multiline
                    style={{marginBottom: 8}}
                />
                <View style={{flexDirection: 'row'}}>
                    <Button mode="contained" onPress={handleAddComment} style={{marginRight: 8}}>{replyTo ? 'Reply' : 'Add Comment'}</Button>
                    {replyTo && (
                        <Button mode="outlined" onPress={() => setReplyTo(null)}>Cancel Reply</Button>
                    )}
                </View>
            </View>

            <Text style={{ fontSize: 18, marginTop: 12 }}>All Comments</Text>
            {comments.length === 0 && <Text style={{marginTop: 8}}>No comments yet</Text>}
            {comments.map(c => (
                <CommentItem
                    key={c.id}
                    comment={c}
                    user={user}
                    editingId={editingId}
                    setEditingId={setEditingId}
                    editText={editText}
                    setEditText={setEditText}
                    handleEditComment={handleEditComment}
                    handleDeleteComment={handleDeleteComment}
                    setReplyTo={setReplyTo}
                />
            ))}
        </>
    );
};

export default CommentsSection;