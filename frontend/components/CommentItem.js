import { View, Text } from "react-native";
import { Card, Button, TextInput } from "react-native-paper";

const CommentItem = ({ comment, user, editingId, setEditingId, editText, setEditText, handleEditComment, handleDeleteComment, setReplyTo }) => {
    return (
        <View style={{marginTop: 8}}>
            <Card>
                <Card.Title title={comment.user?.username} subtitle={new Date(comment.created_date).toLocaleString()} />
                <Card.Content>
                    {editingId === comment.id ? (
                        <>
                            <TextInput
                                value={editText}
                                onChangeText={setEditText}
                                multiline
                                style={{marginBottom: 8}}
                            />
                            <View style={{flexDirection: 'row'}}>
                                <Button mode="contained" onPress={() => handleEditComment(comment.id, editText)} style={{marginRight: 8}}>Save</Button>
                                <Button mode="outlined" onPress={() => {setEditingId(null); setEditText("");}}>Cancel</Button>
                            </View>
                        </>
                    ) : (
                        <Text style={{marginBottom: 8}}>{comment.content}</Text>
                    )}
                    {!editingId && (
                        <View style={{flexDirection: 'row'}}>
                            <Button mode="text" onPress={() => setReplyTo(comment.id)}>Reply</Button>
                            {user && comment.user?.id === user.id && (
                                <>
                                    <Button mode="text" onPress={() => {setEditingId(comment.id); setEditText(comment.content);}}>Edit</Button>
                                    <Button mode="text" onPress={() => {
                                        handleDeleteComment(comment.id)}}>Delete</Button>
                                </>
                            )}
                        </View>
                    )}
                </Card.Content>
            </Card>

            {comment.replies && comment.replies.length > 0 && (
                <View style={{marginLeft: 16, marginTop: 6}}>
                    {comment.replies.map(r => (
                        <Card key={r.id} style={{marginTop: 6}}>
                            <Card.Title title={r.user?.username} subtitle={new Date(r.created_date).toLocaleString()} />
                            <Card.Content>
                                {editingId === r.id ? (
                                    <>
                                        <TextInput
                                            value={editText}
                                            onChangeText={setEditText}
                                            multiline
                                            style={{marginBottom: 8}}
                                        />
                                        <View style={{flexDirection: 'row'}}>
                                            <Button mode="contained" onPress={() => handleEditComment(r.id, editText)} style={{marginRight: 8}}>Save</Button>
                                            <Button mode="outlined" onPress={() => {setEditingId(null); setEditText("");}}>Cancel</Button>
                                        </View>
                                    </>
                                ) : (
                                    <Text>{r.content}</Text>
                                )}
                                {!editingId && user && r.user?.id === user.id && (
                                    <View style={{flexDirection: 'row', marginTop: 8}}>
                                        <Button mode="text" onPress={() => {setEditingId(r.id); setEditText(r.content);}}>Edit</Button>
                                        <Button mode="text" onPress={() => handleDeleteComment(r.id)}>Delete</Button>
                                    </View>
                                )}
                            </Card.Content>
                        </Card>
                    ))}
                </View>
            )}
        </View>
    );
};

export default CommentItem;