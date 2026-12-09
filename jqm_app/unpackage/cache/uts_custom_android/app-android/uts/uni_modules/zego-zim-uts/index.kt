@file:Suppress("UNCHECKED_CAST", "USELESS_CAST", "INAPPLICABLE_JVM_NAME", "UNUSED_ANONYMOUS_PARAMETER", "SENSELESS_COMPARISON", "NAME_SHADOWING", "UNNECESSARY_NOT_NULL_ASSERTION")
package uts.sdk.modules.zegoZimUts
import android.app.Application
import io.dcloud.uniapp.*
import io.dcloud.uniapp.extapi.*
import io.dcloud.unicloud.*
import io.dcloud.uts.*
import io.dcloud.uts.Map
import io.dcloud.uts.Set
import io.dcloud.uts.UTSAndroid
import kotlin.properties.Delegates
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import org.json.JSONObject
import im.zego.zim.ZIM as NZIM
import im.zego.zim.entity.ZIMAppConfig as NZIMAppConfig
import im.zego.zim.entity.ZIMAudioMessage as NZIMAudioMessage
import im.zego.zim.entity.ZIMAudioMessageLiteInfo as NZIMAudioMessageLiteInfo
import im.zego.zim.entity.ZIMBarrageMessage as NZIMBarrageMessage
import im.zego.zim.enums.ZIMBlacklistChangeAction as NZIMBlacklistChangeAction
import im.zego.zim.callback.ZIMBlacklistCheckedCallback as NZIMBlacklistCheckedCallback
import im.zego.zim.callback.ZIMBlacklistQueriedCallback as NZIMBlacklistQueriedCallback
import im.zego.zim.entity.ZIMBlacklistQueryConfig as NZIMBlacklistQueryConfig
import im.zego.zim.callback.ZIMBlacklistUsersAddedCallback as NZIMBlacklistUsersAddedCallback
import im.zego.zim.callback.ZIMBlacklistUsersRemovedCallback as NZIMBlacklistUsersRemovedCallback
import im.zego.zim.enums.ZIMCXHandleType as NZIMCXHandleType
import im.zego.zim.entity.ZIMCacheConfig as NZIMCacheConfig
import im.zego.zim.entity.ZIMCallAcceptConfig as NZIMCallAcceptConfig
import im.zego.zim.callback.ZIMCallAcceptanceSentCallback as NZIMCallAcceptanceSentCallback
import im.zego.zim.entity.ZIMCallCancelConfig as NZIMCallCancelConfig
import im.zego.zim.callback.ZIMCallCancelSentCallback as NZIMCallCancelSentCallback
import im.zego.zim.entity.ZIMCallEndConfig as NZIMCallEndConfig
import im.zego.zim.callback.ZIMCallEndSentCallback as NZIMCallEndSentCallback
import im.zego.zim.entity.ZIMCallEndedSentInfo as NZIMCallEndedSentInfo
import im.zego.zim.entity.ZIMCallInfo as NZIMCallInfo
import im.zego.zim.entity.ZIMCallInvitationCancelledInfo as NZIMCallInvitationCancelledInfo
import im.zego.zim.entity.ZIMCallInvitationCreatedInfo as NZIMCallInvitationCreatedInfo
import im.zego.zim.entity.ZIMCallInvitationEndedInfo as NZIMCallInvitationEndedInfo
import im.zego.zim.callback.ZIMCallInvitationListQueriedCallback as NZIMCallInvitationListQueriedCallback
import im.zego.zim.enums.ZIMCallInvitationMode as NZIMCallInvitationMode
import im.zego.zim.entity.ZIMCallInvitationQueryConfig as NZIMCallInvitationQueryConfig
import im.zego.zim.entity.ZIMCallInvitationReceivedInfo as NZIMCallInvitationReceivedInfo
import im.zego.zim.callback.ZIMCallInvitationSentCallback as NZIMCallInvitationSentCallback
import im.zego.zim.entity.ZIMCallInvitationSentInfo as NZIMCallInvitationSentInfo
import im.zego.zim.entity.ZIMCallInvitationTimeoutInfo as NZIMCallInvitationTimeoutInfo
import im.zego.zim.entity.ZIMCallInviteConfig as NZIMCallInviteConfig
import im.zego.zim.entity.ZIMCallJoinConfig as NZIMCallJoinConfig
import im.zego.zim.callback.ZIMCallJoinSentCallback as NZIMCallJoinSentCallback
import im.zego.zim.entity.ZIMCallJoinSentInfo as NZIMCallJoinSentInfo
import im.zego.zim.entity.ZIMCallQuitConfig as NZIMCallQuitConfig
import im.zego.zim.callback.ZIMCallQuitSentCallback as NZIMCallQuitSentCallback
import im.zego.zim.entity.ZIMCallQuitSentInfo as NZIMCallQuitSentInfo
import im.zego.zim.entity.ZIMCallRejectConfig as NZIMCallRejectConfig
import im.zego.zim.callback.ZIMCallRejectionSentCallback as NZIMCallRejectionSentCallback
import im.zego.zim.entity.ZIMCallUserInfo as NZIMCallUserInfo
import im.zego.zim.entity.ZIMCallUserStateChangeInfo as NZIMCallUserStateChangeInfo
import im.zego.zim.callback.ZIMCallingInvitationSentCallback as NZIMCallingInvitationSentCallback
import im.zego.zim.entity.ZIMCallingInvitationSentInfo as NZIMCallingInvitationSentInfo
import im.zego.zim.entity.ZIMCallingInviteConfig as NZIMCallingInviteConfig
import im.zego.zim.entity.ZIMCombineMessage as NZIMCombineMessage
import im.zego.zim.callback.ZIMCombineMessageDetailQueriedCallback as NZIMCombineMessageDetailQueriedCallback
import im.zego.zim.entity.ZIMCombineMessageLiteInfo as NZIMCombineMessageLiteInfo
import im.zego.zim.entity.ZIMCommandMessage as NZIMCommandMessage
import im.zego.zim.enums.ZIMConnectionEvent as NZIMConnectionEvent
import im.zego.zim.enums.ZIMConnectionState as NZIMConnectionState
import im.zego.zim.entity.ZIMConversation as NZIMConversation
import im.zego.zim.entity.ZIMConversationBaseInfo as NZIMConversationBaseInfo
import im.zego.zim.entity.ZIMConversationChangeInfo as NZIMConversationChangeInfo
import im.zego.zim.entity.ZIMConversationDeleteConfig as NZIMConversationDeleteConfig
import im.zego.zim.callback.ZIMConversationDeletedCallback as NZIMConversationDeletedCallback
import im.zego.zim.callback.ZIMConversationDraftSetCallback as NZIMConversationDraftSetCallback
import im.zego.zim.entity.ZIMConversationFilterOption as NZIMConversationFilterOption
import im.zego.zim.callback.ZIMConversationListQueriedCallback as NZIMConversationListQueriedCallback
import im.zego.zim.callback.ZIMConversationMarkSetCallback as NZIMConversationMarkSetCallback
import im.zego.zim.callback.ZIMConversationMessageReceiptReadSentCallback as NZIMConversationMessageReceiptReadSentCallback
import im.zego.zim.callback.ZIMConversationMessagesAllDeletedCallback as NZIMConversationMessagesAllDeletedCallback
import im.zego.zim.enums.ZIMConversationNotificationStatus as NZIMConversationNotificationStatus
import im.zego.zim.callback.ZIMConversationNotificationStatusSetCallback as NZIMConversationNotificationStatusSetCallback
import im.zego.zim.enums.ZIMConversationPinnedFilter as NZIMConversationPinnedFilter
import im.zego.zim.callback.ZIMConversationPinnedListQueriedCallback as NZIMConversationPinnedListQueriedCallback
import im.zego.zim.callback.ZIMConversationPinnedStateUpdatedCallback as NZIMConversationPinnedStateUpdatedCallback
import im.zego.zim.callback.ZIMConversationQueriedCallback as NZIMConversationQueriedCallback
import im.zego.zim.entity.ZIMConversationQueryConfig as NZIMConversationQueryConfig
import im.zego.zim.entity.ZIMConversationSearchConfig as NZIMConversationSearchConfig
import im.zego.zim.entity.ZIMConversationSearchInfo as NZIMConversationSearchInfo
import im.zego.zim.enums.ZIMConversationSyncState as NZIMConversationSyncState
import im.zego.zim.callback.ZIMConversationTotalUnreadMessageCountClearedCallback as NZIMConversationTotalUnreadMessageCountClearedCallback
import im.zego.zim.callback.ZIMConversationTotalUnreadMessageCountQueriedCallback as NZIMConversationTotalUnreadMessageCountQueriedCallback
import im.zego.zim.entity.ZIMConversationTotalUnreadMessageCountQueryConfig as NZIMConversationTotalUnreadMessageCountQueryConfig
import im.zego.zim.enums.ZIMConversationType as NZIMConversationType
import im.zego.zim.callback.ZIMConversationUnreadMessageCountClearedCallback as NZIMConversationUnreadMessageCountClearedCallback
import im.zego.zim.callback.ZIMConversationsAllDeletedCallback as NZIMConversationsAllDeletedCallback
import im.zego.zim.entity.ZIMConversationsAllDeletedInfo as NZIMConversationsAllDeletedInfo
import im.zego.zim.callback.ZIMConversationsSearchedCallback as NZIMConversationsSearchedCallback
import im.zego.zim.entity.ZIMCustomMessage as NZIMCustomMessage
import im.zego.zim.entity.ZIMCustomMessageLiteInfo as NZIMCustomMessageLiteInfo
import im.zego.zim.entity.ZIMError as NZIMError
import im.zego.zim.entity.ZIMErrorUserInfo as NZIMErrorUserInfo
import im.zego.zim.callback.ZIMEventHandler as NZIMEventHandler
import im.zego.zim.entity.ZIMFileCacheClearConfig as NZIMFileCacheClearConfig
import im.zego.zim.callback.ZIMFileCacheClearedCallback as NZIMFileCacheClearedCallback
import im.zego.zim.entity.ZIMFileCacheInfo as NZIMFileCacheInfo
import im.zego.zim.callback.ZIMFileCacheQueriedCallback as NZIMFileCacheQueriedCallback
import im.zego.zim.entity.ZIMFileCacheQueryConfig as NZIMFileCacheQueryConfig
import im.zego.zim.entity.ZIMFileMessage as NZIMFileMessage
import im.zego.zim.entity.ZIMFileMessageLiteInfo as NZIMFileMessageLiteInfo
import im.zego.zim.entity.ZIMFriendAddConfig as NZIMFriendAddConfig
import im.zego.zim.callback.ZIMFriendAddedCallback as NZIMFriendAddedCallback
import im.zego.zim.callback.ZIMFriendAliasUpdatedCallback as NZIMFriendAliasUpdatedCallback
import im.zego.zim.entity.ZIMFriendApplicationAcceptConfig as NZIMFriendApplicationAcceptConfig
import im.zego.zim.callback.ZIMFriendApplicationAcceptedCallback as NZIMFriendApplicationAcceptedCallback
import im.zego.zim.entity.ZIMFriendApplicationInfo as NZIMFriendApplicationInfo
import im.zego.zim.enums.ZIMFriendApplicationListChangeAction as NZIMFriendApplicationListChangeAction
import im.zego.zim.callback.ZIMFriendApplicationListQueriedCallback as NZIMFriendApplicationListQueriedCallback
import im.zego.zim.entity.ZIMFriendApplicationListQueryConfig as NZIMFriendApplicationListQueryConfig
import im.zego.zim.entity.ZIMFriendApplicationRejectConfig as NZIMFriendApplicationRejectConfig
import im.zego.zim.callback.ZIMFriendApplicationRejectedCallback as NZIMFriendApplicationRejectedCallback
import im.zego.zim.entity.ZIMFriendApplicationSendConfig as NZIMFriendApplicationSendConfig
import im.zego.zim.callback.ZIMFriendApplicationSentCallback as NZIMFriendApplicationSentCallback
import im.zego.zim.callback.ZIMFriendAttributesUpdatedCallback as NZIMFriendAttributesUpdatedCallback
import im.zego.zim.entity.ZIMFriendDeleteConfig as NZIMFriendDeleteConfig
import im.zego.zim.enums.ZIMFriendDeleteType as NZIMFriendDeleteType
import im.zego.zim.entity.ZIMFriendInfo as NZIMFriendInfo
import im.zego.zim.enums.ZIMFriendListChangeAction as NZIMFriendListChangeAction
import im.zego.zim.callback.ZIMFriendListQueriedCallback as NZIMFriendListQueriedCallback
import im.zego.zim.entity.ZIMFriendListQueryConfig as NZIMFriendListQueryConfig
import im.zego.zim.entity.ZIMFriendRelationCheckConfig as NZIMFriendRelationCheckConfig
import im.zego.zim.enums.ZIMFriendRelationCheckType as NZIMFriendRelationCheckType
import im.zego.zim.entity.ZIMFriendRelationInfo as NZIMFriendRelationInfo
import im.zego.zim.entity.ZIMFriendSearchConfig as NZIMFriendSearchConfig
import im.zego.zim.callback.ZIMFriendsDeletedCallback as NZIMFriendsDeletedCallback
import im.zego.zim.callback.ZIMFriendsInfoQueriedCallback as NZIMFriendsInfoQueriedCallback
import im.zego.zim.callback.ZIMFriendsRelationCheckedCallback as NZIMFriendsRelationCheckedCallback
import im.zego.zim.callback.ZIMFriendsSearchedCallback as NZIMFriendsSearchedCallback
import im.zego.zim.enums.ZIMGeofencingType as NZIMGeofencingType
import im.zego.zim.entity.ZIMGroup as NZIMGroup
import im.zego.zim.entity.ZIMGroupAdvancedConfig as NZIMGroupAdvancedConfig
import im.zego.zim.callback.ZIMGroupAliasUpdatedCallback as NZIMGroupAliasUpdatedCallback
import im.zego.zim.entity.ZIMGroupApplicationInfo as NZIMGroupApplicationInfo
import im.zego.zim.enums.ZIMGroupApplicationListChangeAction as NZIMGroupApplicationListChangeAction
import im.zego.zim.callback.ZIMGroupApplicationListQueriedCallback as NZIMGroupApplicationListQueriedCallback
import im.zego.zim.entity.ZIMGroupApplicationListQueryConfig as NZIMGroupApplicationListQueryConfig
import im.zego.zim.callback.ZIMGroupAttributesOperatedCallback as NZIMGroupAttributesOperatedCallback
import im.zego.zim.callback.ZIMGroupAttributesQueriedCallback as NZIMGroupAttributesQueriedCallback
import im.zego.zim.entity.ZIMGroupAttributesUpdateInfo as NZIMGroupAttributesUpdateInfo
import im.zego.zim.callback.ZIMGroupAvatarUrlUpdatedCallback as NZIMGroupAvatarUrlUpdatedCallback
import im.zego.zim.enums.ZIMGroupBeInviteMode as NZIMGroupBeInviteMode
import im.zego.zim.callback.ZIMGroupBeInviteModeUpdatedCallback as NZIMGroupBeInviteModeUpdatedCallback
import im.zego.zim.entity.ZIMGroupConversation as NZIMGroupConversation
import im.zego.zim.callback.ZIMGroupCreatedCallback as NZIMGroupCreatedCallback
import im.zego.zim.callback.ZIMGroupDismissedCallback as NZIMGroupDismissedCallback
import im.zego.zim.enums.ZIMGroupEvent as NZIMGroupEvent
import im.zego.zim.entity.ZIMGroupFullInfo as NZIMGroupFullInfo
import im.zego.zim.entity.ZIMGroupInfo as NZIMGroupInfo
import im.zego.zim.callback.ZIMGroupInfoQueriedCallback as NZIMGroupInfoQueriedCallback
import im.zego.zim.entity.ZIMGroupInviteApplicationAcceptConfig as NZIMGroupInviteApplicationAcceptConfig
import im.zego.zim.callback.ZIMGroupInviteApplicationAcceptedCallback as NZIMGroupInviteApplicationAcceptedCallback
import im.zego.zim.entity.ZIMGroupInviteApplicationRejectConfig as NZIMGroupInviteApplicationRejectConfig
import im.zego.zim.callback.ZIMGroupInviteApplicationRejectedCallback as NZIMGroupInviteApplicationRejectedCallback
import im.zego.zim.entity.ZIMGroupInviteApplicationSendConfig as NZIMGroupInviteApplicationSendConfig
import im.zego.zim.callback.ZIMGroupInviteApplicationsSentCallback as NZIMGroupInviteApplicationsSentCallback
import im.zego.zim.enums.ZIMGroupInviteMode as NZIMGroupInviteMode
import im.zego.zim.callback.ZIMGroupInviteModeUpdatedCallback as NZIMGroupInviteModeUpdatedCallback
import im.zego.zim.entity.ZIMGroupJoinApplicationAcceptConfig as NZIMGroupJoinApplicationAcceptConfig
import im.zego.zim.callback.ZIMGroupJoinApplicationAcceptedCallback as NZIMGroupJoinApplicationAcceptedCallback
import im.zego.zim.entity.ZIMGroupJoinApplicationRejectConfig as NZIMGroupJoinApplicationRejectConfig
import im.zego.zim.callback.ZIMGroupJoinApplicationRejectedCallback as NZIMGroupJoinApplicationRejectedCallback
import im.zego.zim.entity.ZIMGroupJoinApplicationSendConfig as NZIMGroupJoinApplicationSendConfig
import im.zego.zim.callback.ZIMGroupJoinApplicationSentCallback as NZIMGroupJoinApplicationSentCallback
import im.zego.zim.enums.ZIMGroupJoinMode as NZIMGroupJoinMode
import im.zego.zim.callback.ZIMGroupJoinModeUpdatedCallback as NZIMGroupJoinModeUpdatedCallback
import im.zego.zim.callback.ZIMGroupJoinedCallback as NZIMGroupJoinedCallback
import im.zego.zim.callback.ZIMGroupLeftCallback as NZIMGroupLeftCallback
import im.zego.zim.callback.ZIMGroupListQueriedCallback as NZIMGroupListQueriedCallback
import im.zego.zim.callback.ZIMGroupMemberCountQueriedCallback as NZIMGroupMemberCountQueriedCallback
import im.zego.zim.enums.ZIMGroupMemberEvent as NZIMGroupMemberEvent
import im.zego.zim.entity.ZIMGroupMemberInfo as NZIMGroupMemberInfo
import im.zego.zim.callback.ZIMGroupMemberInfoQueriedCallback as NZIMGroupMemberInfoQueriedCallback
import im.zego.zim.callback.ZIMGroupMemberKickedCallback as NZIMGroupMemberKickedCallback
import im.zego.zim.callback.ZIMGroupMemberListQueriedCallback as NZIMGroupMemberListQueriedCallback
import im.zego.zim.entity.ZIMGroupMemberMuteConfig as NZIMGroupMemberMuteConfig
import im.zego.zim.callback.ZIMGroupMemberMutedListQueriedCallback as NZIMGroupMemberMutedListQueriedCallback
import im.zego.zim.entity.ZIMGroupMemberMutedListQueryConfig as NZIMGroupMemberMutedListQueryConfig
import im.zego.zim.callback.ZIMGroupMemberNicknameUpdatedCallback as NZIMGroupMemberNicknameUpdatedCallback
import im.zego.zim.entity.ZIMGroupMemberQueryConfig as NZIMGroupMemberQueryConfig
import im.zego.zim.callback.ZIMGroupMemberRoleUpdatedCallback as NZIMGroupMemberRoleUpdatedCallback
import im.zego.zim.entity.ZIMGroupMemberSearchConfig as NZIMGroupMemberSearchConfig
import im.zego.zim.entity.ZIMGroupMemberSimpleInfo as NZIMGroupMemberSimpleInfo
import im.zego.zim.enums.ZIMGroupMemberState as NZIMGroupMemberState
import im.zego.zim.callback.ZIMGroupMembersMutedCallback as NZIMGroupMembersMutedCallback
import im.zego.zim.callback.ZIMGroupMembersSearchedCallback as NZIMGroupMembersSearchedCallback
import im.zego.zim.callback.ZIMGroupMessageReceiptMemberListQueriedCallback as NZIMGroupMessageReceiptMemberListQueriedCallback
import im.zego.zim.entity.ZIMGroupMessageReceiptMemberQueryConfig as NZIMGroupMessageReceiptMemberQueryConfig
import im.zego.zim.entity.ZIMGroupMuteConfig as NZIMGroupMuteConfig
import im.zego.zim.entity.ZIMGroupMuteInfo as NZIMGroupMuteInfo
import im.zego.zim.enums.ZIMGroupMuteMode as NZIMGroupMuteMode
import im.zego.zim.callback.ZIMGroupMutedCallback as NZIMGroupMutedCallback
import im.zego.zim.callback.ZIMGroupNameUpdatedCallback as NZIMGroupNameUpdatedCallback
import im.zego.zim.callback.ZIMGroupNoticeUpdatedCallback as NZIMGroupNoticeUpdatedCallback
import im.zego.zim.entity.ZIMGroupOperatedInfo as NZIMGroupOperatedInfo
import im.zego.zim.callback.ZIMGroupOwnerTransferredCallback as NZIMGroupOwnerTransferredCallback
import im.zego.zim.entity.ZIMGroupSearchConfig as NZIMGroupSearchConfig
import im.zego.zim.entity.ZIMGroupSearchInfo as NZIMGroupSearchInfo
import im.zego.zim.enums.ZIMGroupState as NZIMGroupState
import im.zego.zim.callback.ZIMGroupUsersInvitedCallback as NZIMGroupUsersInvitedCallback
import im.zego.zim.entity.ZIMGroupVerifyInfo as NZIMGroupVerifyInfo
import im.zego.zim.callback.ZIMGroupsSearchedCallback as NZIMGroupsSearchedCallback
import im.zego.zim.entity.ZIMImageMessage as NZIMImageMessage
import im.zego.zim.entity.ZIMImageMessageLiteInfo as NZIMImageMessageLiteInfo
import im.zego.zim.entity.ZIMLogConfig as NZIMLogConfig
import im.zego.zim.callback.ZIMLogUploadedCallback as NZIMLogUploadedCallback
import im.zego.zim.callback.ZIMLoggedInCallback as NZIMLoggedInCallback
import im.zego.zim.entity.ZIMLoginConfig as NZIMLoginConfig
import im.zego.zim.entity.ZIMMediaDownloadConfig as NZIMMediaDownloadConfig
import im.zego.zim.callback.ZIMMediaDownloadedCallback as NZIMMediaDownloadedCallback
import im.zego.zim.enums.ZIMMediaFileType as NZIMMediaFileType
import im.zego.zim.entity.ZIMMediaMessage as NZIMMediaMessage
import im.zego.zim.entity.ZIMMediaMessageLiteInfo as NZIMMediaMessageLiteInfo
import im.zego.zim.entity.ZIMMessage as NZIMMessage
import im.zego.zim.entity.ZIMMessageDeleteConfig as NZIMMessageDeleteConfig
import im.zego.zim.callback.ZIMMessageDeletedCallback as NZIMMessageDeletedCallback
import im.zego.zim.entity.ZIMMessageDeletedInfo as NZIMMessageDeletedInfo
import im.zego.zim.enums.ZIMMessageDirection as NZIMMessageDirection
import im.zego.zim.entity.ZIMMessageEditConfig as NZIMMessageEditConfig
import im.zego.zim.entity.ZIMMessageExportConfig as NZIMMessageExportConfig
import im.zego.zim.callback.ZIMMessageExportedCallback as NZIMMessageExportedCallback
import im.zego.zim.entity.ZIMMessageImportConfig as NZIMMessageImportConfig
import im.zego.zim.callback.ZIMMessageImportedCallback as NZIMMessageImportedCallback
import im.zego.zim.callback.ZIMMessageInsertedCallback as NZIMMessageInsertedCallback
import im.zego.zim.entity.ZIMMessageLiteInfo as NZIMMessageLiteInfo
import im.zego.zim.callback.ZIMMessageLocalExtendedDataUpdatedCallback as NZIMMessageLocalExtendedDataUpdatedCallback
import im.zego.zim.entity.ZIMMessageMentionedInfo as NZIMMessageMentionedInfo
import im.zego.zim.enums.ZIMMessageOrder as NZIMMessageOrder
import im.zego.zim.entity.ZIMMessagePinStatusChangeInfo as NZIMMessagePinStatusChangeInfo
import im.zego.zim.callback.ZIMMessagePinnedCallback as NZIMMessagePinnedCallback
import im.zego.zim.enums.ZIMMessagePriority as NZIMMessagePriority
import im.zego.zim.callback.ZIMMessageQueriedCallback as NZIMMessageQueriedCallback
import im.zego.zim.entity.ZIMMessageQueryConfig as NZIMMessageQueryConfig
import im.zego.zim.entity.ZIMMessageReaction as NZIMMessageReaction
import im.zego.zim.callback.ZIMMessageReactionAddedCallback as NZIMMessageReactionAddedCallback
import im.zego.zim.callback.ZIMMessageReactionDeletedCallback as NZIMMessageReactionDeletedCallback
import im.zego.zim.entity.ZIMMessageReactionUserInfo as NZIMMessageReactionUserInfo
import im.zego.zim.callback.ZIMMessageReactionUserListQueriedCallback as NZIMMessageReactionUserListQueriedCallback
import im.zego.zim.entity.ZIMMessageReactionUserQueryConfig as NZIMMessageReactionUserQueryConfig
import im.zego.zim.entity.ZIMMessageReceiptInfo as NZIMMessageReceiptInfo
import im.zego.zim.enums.ZIMMessageReceiptStatus as NZIMMessageReceiptStatus
import im.zego.zim.callback.ZIMMessageReceiptsInfoQueriedCallback as NZIMMessageReceiptsInfoQueriedCallback
import im.zego.zim.callback.ZIMMessageReceiptsReadSentCallback as NZIMMessageReceiptsReadSentCallback
import im.zego.zim.entity.ZIMMessageReceivedInfo as NZIMMessageReceivedInfo
import im.zego.zim.entity.ZIMMessageRepliedInfo as NZIMMessageRepliedInfo
import im.zego.zim.enums.ZIMMessageRepliedInfoState as NZIMMessageRepliedInfoState
import im.zego.zim.callback.ZIMMessageRepliedListQueriedCallback as NZIMMessageRepliedListQueriedCallback
import im.zego.zim.entity.ZIMMessageRepliedListQueryConfig as NZIMMessageRepliedListQueryConfig
import im.zego.zim.entity.ZIMMessageRevokeConfig as NZIMMessageRevokeConfig
import im.zego.zim.enums.ZIMMessageRevokeStatus as NZIMMessageRevokeStatus
import im.zego.zim.callback.ZIMMessageRevokedCallback as NZIMMessageRevokedCallback
import im.zego.zim.entity.ZIMMessageRootRepliedCountInfo as NZIMMessageRootRepliedCountInfo
import im.zego.zim.entity.ZIMMessageRootRepliedInfo as NZIMMessageRootRepliedInfo
import im.zego.zim.entity.ZIMMessageSearchConfig as NZIMMessageSearchConfig
import im.zego.zim.entity.ZIMMessageSendConfig as NZIMMessageSendConfig
import im.zego.zim.callback.ZIMMessageSentFullCallback as NZIMMessageSentFullCallback
import im.zego.zim.enums.ZIMMessageSentStatus as NZIMMessageSentStatus
import im.zego.zim.entity.ZIMMessageSentStatusChangeInfo as NZIMMessageSentStatusChangeInfo
import im.zego.zim.enums.ZIMMessageType as NZIMMessageType
import im.zego.zim.callback.ZIMMessagesGlobalSearchedCallback as NZIMMessagesGlobalSearchedCallback
import im.zego.zim.callback.ZIMMessagesSearchedCallback as NZIMMessagesSearchedCallback
import im.zego.zim.entity.ZIMMultipleMessage as NZIMMultipleMessage
import im.zego.zim.entity.ZIMMultipleMessageLiteInfo as NZIMMultipleMessageLiteInfo
import im.zego.zim.entity.ZIMOfflinePushPrivateMessageTemplate as NZIMOfflinePushPrivateMessageTemplate
import im.zego.zim.callback.ZIMPinnedMessageListQueriedCallback as NZIMPinnedMessageListQueriedCallback
import im.zego.zim.enums.ZIMPlatformType as NZIMPlatformType
import im.zego.zim.entity.ZIMPushConfig as NZIMPushConfig
import im.zego.zim.entity.ZIMRevokeMessage as NZIMRevokeMessage
import im.zego.zim.entity.ZIMRevokeMessageLiteInfo as NZIMRevokeMessageLiteInfo
import im.zego.zim.enums.ZIMRevokeType as NZIMRevokeType
import im.zego.zim.entity.ZIMRoomAdvancedConfig as NZIMRoomAdvancedConfig
import im.zego.zim.callback.ZIMRoomAllLeftCallback as NZIMRoomAllLeftCallback
import im.zego.zim.callback.ZIMRoomAttributesBatchOperatedCallback as NZIMRoomAttributesBatchOperatedCallback
import im.zego.zim.entity.ZIMRoomAttributesBatchOperationConfig as NZIMRoomAttributesBatchOperationConfig
import im.zego.zim.entity.ZIMRoomAttributesDeleteConfig as NZIMRoomAttributesDeleteConfig
import im.zego.zim.callback.ZIMRoomAttributesOperatedCallback as NZIMRoomAttributesOperatedCallback
import im.zego.zim.callback.ZIMRoomAttributesQueriedCallback as NZIMRoomAttributesQueriedCallback
import im.zego.zim.entity.ZIMRoomAttributesSetConfig as NZIMRoomAttributesSetConfig
import im.zego.zim.entity.ZIMRoomAttributesUpdateInfo as NZIMRoomAttributesUpdateInfo
import im.zego.zim.callback.ZIMRoomCreatedCallback as NZIMRoomCreatedCallback
import im.zego.zim.callback.ZIMRoomEnteredCallback as NZIMRoomEnteredCallback
import im.zego.zim.enums.ZIMRoomEvent as NZIMRoomEvent
import im.zego.zim.entity.ZIMRoomFullInfo as NZIMRoomFullInfo
import im.zego.zim.entity.ZIMRoomInfo as NZIMRoomInfo
import im.zego.zim.callback.ZIMRoomJoinedCallback as NZIMRoomJoinedCallback
import im.zego.zim.callback.ZIMRoomLeftCallback as NZIMRoomLeftCallback
import im.zego.zim.entity.ZIMRoomMemberAttributesInfo as NZIMRoomMemberAttributesInfo
import im.zego.zim.callback.ZIMRoomMemberAttributesListQueriedCallback as NZIMRoomMemberAttributesListQueriedCallback
import im.zego.zim.entity.ZIMRoomMemberAttributesOperatedInfo as NZIMRoomMemberAttributesOperatedInfo
import im.zego.zim.entity.ZIMRoomMemberAttributesQueryConfig as NZIMRoomMemberAttributesQueryConfig
import im.zego.zim.entity.ZIMRoomMemberAttributesSetConfig as NZIMRoomMemberAttributesSetConfig
import im.zego.zim.entity.ZIMRoomMemberAttributesUpdateInfo as NZIMRoomMemberAttributesUpdateInfo
import im.zego.zim.entity.ZIMRoomMemberInfo as NZIMRoomMemberInfo
import im.zego.zim.callback.ZIMRoomMemberQueriedCallback as NZIMRoomMemberQueriedCallback
import im.zego.zim.entity.ZIMRoomMemberQueryConfig as NZIMRoomMemberQueryConfig
import im.zego.zim.callback.ZIMRoomMembersAttributesOperatedCallback as NZIMRoomMembersAttributesOperatedCallback
import im.zego.zim.callback.ZIMRoomMembersAttributesQueriedCallback as NZIMRoomMembersAttributesQueriedCallback
import im.zego.zim.callback.ZIMRoomMembersQueriedCallback as NZIMRoomMembersQueriedCallback
import im.zego.zim.callback.ZIMRoomOnlineMemberCountQueriedCallback as NZIMRoomOnlineMemberCountQueriedCallback
import im.zego.zim.entity.ZIMRoomOperatedInfo as NZIMRoomOperatedInfo
import im.zego.zim.enums.ZIMRoomState as NZIMRoomState
import im.zego.zim.callback.ZIMRoomSwitchedCallback as NZIMRoomSwitchedCallback
import im.zego.zim.entity.ZIMSelfUserInfo as NZIMSelfUserInfo
import im.zego.zim.callback.ZIMSelfUserInfoQueriedCallback as NZIMSelfUserInfoQueriedCallback
import im.zego.zim.entity.ZIMSendingMessageCancelConfig as NZIMSendingMessageCancelConfig
import im.zego.zim.callback.ZIMSendingMessageCancelledCallback as NZIMSendingMessageCancelledCallback
import im.zego.zim.callback.ZIMSubscribedUserStatusListQueriedCallback as NZIMSubscribedUserStatusListQueriedCallback
import im.zego.zim.entity.ZIMSubscribedUserStatusQueryConfig as NZIMSubscribedUserStatusQueryConfig
import im.zego.zim.entity.ZIMTextMessage as NZIMTextMessage
import im.zego.zim.entity.ZIMTextMessageLiteInfo as NZIMTextMessageLiteInfo
import im.zego.zim.entity.ZIMTipsMessage as NZIMTipsMessage
import im.zego.zim.entity.ZIMTipsMessageChangeInfo as NZIMTipsMessageChangeInfo
import im.zego.zim.enums.ZIMTipsMessageEvent as NZIMTipsMessageEvent
import im.zego.zim.entity.ZIMTipsMessageGroupChangeInfo as NZIMTipsMessageGroupChangeInfo
import im.zego.zim.entity.ZIMTipsMessageGroupMemberChangeInfo as NZIMTipsMessageGroupMemberChangeInfo
import im.zego.zim.entity.ZIMTipsMessagePinStatusChangeInfo as NZIMTipsMessagePinStatusChangeInfo
import im.zego.zim.callback.ZIMTokenRenewedCallback as NZIMTokenRenewedCallback
import im.zego.zim.callback.ZIMUserAvatarUrlUpdatedCallback as NZIMUserAvatarUrlUpdatedCallback
import im.zego.zim.callback.ZIMUserCustomStatusUpdatedCallback as NZIMUserCustomStatusUpdatedCallback
import im.zego.zim.callback.ZIMUserExtendedDataUpdatedCallback as NZIMUserExtendedDataUpdatedCallback
import im.zego.zim.entity.ZIMUserFullInfo as NZIMUserFullInfo
import im.zego.zim.entity.ZIMUserInfo as NZIMUserInfo
import im.zego.zim.callback.ZIMUserNameUpdatedCallback as NZIMUserNameUpdatedCallback
import im.zego.zim.entity.ZIMUserOfflinePushRule as NZIMUserOfflinePushRule
import im.zego.zim.callback.ZIMUserOfflinePushRuleUpdatedCallback as NZIMUserOfflinePushRuleUpdatedCallback
import im.zego.zim.entity.ZIMUserRule as NZIMUserRule
import im.zego.zim.entity.ZIMUserStatus as NZIMUserStatus
import im.zego.zim.entity.ZIMUserStatusSubscribeConfig as NZIMUserStatusSubscribeConfig
import im.zego.zim.entity.ZIMUserStatusSubscription as NZIMUserStatusSubscription
import im.zego.zim.callback.ZIMUsersInfoQueriedCallback as NZIMUsersInfoQueriedCallback
import im.zego.zim.entity.ZIMUsersInfoQueryConfig as NZIMUsersInfoQueryConfig
import im.zego.zim.callback.ZIMUsersStatusQueriedCallback as NZIMUsersStatusQueriedCallback
import im.zego.zim.callback.ZIMUsersStatusSubscribedCallback as NZIMUsersStatusSubscribedCallback
import im.zego.zim.callback.ZIMUsersStatusUnsubscribedCallback as NZIMUsersStatusUnsubscribedCallback
import im.zego.zim.entity.ZIMVideoMessage as NZIMVideoMessage
import im.zego.zim.entity.ZIMVideoMessageLiteInfo as NZIMVideoMessageLiteInfo
import im.zego.zim.entity.ZIMVoIPConfig as NZIMVoIPConfig
import io.dcloud.uniapp.extapi.getAppBaseInfo as uni_getAppBaseInfo
typealias ZIMGeofencingType = Number
typealias ZIMPlatformType = Number
typealias ZIMCXHandleType = Number
typealias ZIMConnectionState = Number
typealias ZIMConnectionEvent = Number
typealias ZIMUserOnlineStatus = Number
typealias ZIMConversationType = Number
typealias ZIMConversationEvent = Number
typealias ZIMConversationNotificationStatus = Number
typealias ZIMConversationPinnedFilter = Number
typealias ZIMConversationSyncState = Number
typealias ZIMMessagePriority = Number
typealias ZIMMessageType = Number
typealias ZIMMessageSentStatus = Number
typealias ZIMMessageDirection = Number
typealias ZIMMessageOrder = Number
typealias ZIMMessageRepliedInfoState = Number
typealias ZIMMessageReceiptStatus = Number
typealias ZIMMessageRevokeStatus = Number
typealias ZIMRevokeType = Number
typealias ZIMMessagePinStatus = Number
typealias ZIMMessageMentionedType = Number
typealias ZIMMessageDeleteType = Number
typealias ZIMMediaFileType = Number
typealias ZIMTipsMessageEvent = Number
typealias ZIMTipsMessageChangeInfoType = Number
typealias ZIMRoomState = Number
typealias ZIMRoomEvent = Number
typealias ZIMRoomAttributesUpdateAction = Number
typealias ZIMGroupMessageNotificationStatus = Number
typealias ZIMGroupState = Number
typealias ZIMGroupEvent = Number
typealias ZIMGroupMemberState = Number
typealias ZIMGroupMemberEvent = Number
typealias ZIMGroupAttributesUpdateAction = Number
typealias ZIMGroupMuteMode = Number
typealias ZIMGroupJoinMode = Number
typealias ZIMGroupInviteMode = Number
typealias ZIMGroupBeInviteMode = Number
typealias ZIMGroupEnterType = Number
typealias ZIMGroupApplicationType = Number
typealias ZIMGroupApplicationState = Number
typealias ZIMGroupApplicationListChangeAction = Number
typealias ZIMCallInvitationMode = Number
typealias ZIMCallState = Number
typealias ZIMCallUserState = Number
typealias ZIMBlacklistChangeAction = Number
typealias ZIMUserRelationType = Number
typealias ZIMFriendRelationCheckType = Number
typealias ZIMFriendDeleteType = Number
typealias ZIMFriendListChangeAction = Number
typealias ZIMFriendApplicationType = Number
typealias ZIMFriendApplicationState = Number
typealias ZIMFriendApplicationListChangeAction = Number
open class ZIMError (
    @JsonNotNull
    open var code: Number,
    @JsonNotNull
    open var message: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMError", "uni_modules/zego-zim-uts/utssdk/interface.uts", 498, 13)
    }
}
open class ZIMAppConfig (
    @JsonNotNull
    open var appID: Number,
    @JsonNotNull
    open var appSign: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMAppConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 502, 13)
    }
}
open class ZIMLogConfig (
    open var logPath: String? = null,
    open var logSize: Number? = null,
    open var logLevel: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMLogConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 511, 13)
    }
}
open class ZIMLoginConfig (
    @JsonNotNull
    open var token: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var customStatus: String,
    @JsonNotNull
    open var isOfflineLogin: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMLoginConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 516, 13)
    }
}
open class ZIMCacheConfig (
    @JsonNotNull
    open var cachePath: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCacheConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 522, 13)
    }
}
open class ZIMUserInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var userAvatarUrl: String,
    @JsonNotNull
    open var userExtendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 525, 13)
    }
}
open class ZIMUserFullInfo (
    @JsonNotNull
    open var baseInfo: ZIMUserInfo,
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserFullInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 531, 13)
    }
}
open class ZIMErrorUserInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var reason: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMErrorUserInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 535, 13)
    }
}
open class ZIMUserStatus (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var customStatus: String,
    @JsonNotNull
    open var onlineStatus: ZIMUserOnlineStatus,
    @JsonNotNull
    open var onlinePlatforms: UTSArray<ZIMPlatformType>,
    @JsonNotNull
    open var lastUpdateTime: Number,
    @JsonNotNull
    open var lastOnlineStatusUpdateTime: Number,
    @JsonNotNull
    open var lastCustomStatusUpdateTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserStatus", "uni_modules/zego-zim-uts/utssdk/interface.uts", 539, 13)
    }
}
open class ZIMUserStatusSubscription (
    @JsonNotNull
    open var userStatus: ZIMUserStatus,
    @JsonNotNull
    open var subscribeExpiredTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserStatusSubscription", "uni_modules/zego-zim-uts/utssdk/interface.uts", 548, 13)
    }
}
open class ZIMTokenRenewedResult (
    @JsonNotNull
    open var token: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMTokenRenewedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 552, 13)
    }
}
open class ZIMUsersInfoQueriedResult (
    @JsonNotNull
    open var userList: UTSArray<ZIMUserFullInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUsersInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 555, 13)
    }
}
open class ZIMUserNameUpdatedResult (
    @JsonNotNull
    open var userName: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserNameUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 559, 13)
    }
}
open class ZIMUserAvatarUrlUpdatedResult (
    @JsonNotNull
    open var userAvatarUrl: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserAvatarUrlUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 562, 13)
    }
}
open class ZIMUserExtendedDataUpdatedResult (
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserExtendedDataUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 565, 13)
    }
}
open class ZIMUserCustomStatusUpdatedResult (
    @JsonNotNull
    open var customStatus: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserCustomStatusUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 568, 13)
    }
}
open class ZIMUserOfflinePushRule (
    @JsonNotNull
    open var onlinePlatforms: UTSArray<ZIMPlatformType>,
    @JsonNotNull
    open var notToReceiveOfflinePushPlatforms: UTSArray<ZIMPlatformType>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserOfflinePushRule", "uni_modules/zego-zim-uts/utssdk/interface.uts", 571, 13)
    }
}
open class ZIMUserRule (
    @JsonNotNull
    open var offlinePushRule: ZIMUserOfflinePushRule,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserRule", "uni_modules/zego-zim-uts/utssdk/interface.uts", 575, 13)
    }
}
open class ZIMUserOfflinePushRuleUpdatedResult (
    @JsonNotNull
    open var offlinePushRule: ZIMUserOfflinePushRule,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserOfflinePushRuleUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 578, 13)
    }
}
open class ZIMSelfUserInfo (
    @JsonNotNull
    open var userRule: ZIMUserRule,
    @JsonNotNull
    open var userStatus: ZIMUserStatus,
    @JsonNotNull
    open var userFullInfo: ZIMUserFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMSelfUserInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 581, 13)
    }
}
open class ZIMSelfUserInfoQueriedResult (
    @JsonNotNull
    open var selfUserInfo: ZIMSelfUserInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMSelfUserInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 586, 13)
    }
}
open class ZIMUsersInfoQueryConfig (
    @JsonNotNull
    open var isQueryFromServer: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUsersInfoQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 589, 13)
    }
}
open class ZIMUserStatusSubscribeConfig (
    @JsonNotNull
    open var subscriptionDuration: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUserStatusSubscribeConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 592, 13)
    }
}
open class ZIMSubscribedUserStatusQueryConfig (
    open var userIDs: UTSArray<String>? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMSubscribedUserStatusQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 595, 13)
    }
}
open class ZIMUsersStatusSubscribedResult (
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUsersStatusSubscribedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 598, 13)
    }
}
open class ZIMUsersStatusUnsubscribedResult (
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUsersStatusUnsubscribedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 601, 13)
    }
}
open class ZIMUsersStatusQueriedResult (
    @JsonNotNull
    open var userStatusList: UTSArray<ZIMUserStatus>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMUsersStatusQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 604, 13)
    }
}
open class ZIMSubscribedUserStatusListQueriedResult (
    @JsonNotNull
    open var userStatusSubscriptionList: UTSArray<ZIMUserStatusSubscription>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMSubscribedUserStatusListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 608, 13)
    }
}
open class ZIMConversationBaseInfo (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationBaseInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 611, 13)
    }
}
open class ZIMConversation (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationName: String,
    @JsonNotNull
    open var conversationAlias: String,
    @JsonNotNull
    open var conversationAvatarUrl: String,
    @JsonNotNull
    open var type: ZIMConversationType,
    @JsonNotNull
    open var unreadMessageCount: Number,
    @JsonNotNull
    open var orderKey: Number,
    @JsonNotNull
    open var notificationStatus: ZIMConversationNotificationStatus,
    @JsonNotNull
    open var isPinned: Boolean = false,
    @JsonNotNull
    open var pinnedTime: Number,
    @JsonNotNull
    open var draft: String,
    @JsonNotNull
    open var marks: UTSArray<Number>,
    @JsonNotNull
    open var mentionedInfoList: UTSArray<ZIMMessageMentionedInfo>,
    open var lastMessage: ZIMMessage? = null,
    open var isDisabled: Boolean? = null,
    open var mutedExpiredTime: Number? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversation", "uni_modules/zego-zim-uts/utssdk/interface.uts", 615, 13)
    }
}
open class ZIMMessageRepliedInfo (
    @JsonNotNull
    open var state: ZIMMessageRepliedInfoState,
    @JsonNotNull
    open var messageSeq: Number,
    @JsonNotNull
    open var messageID: String,
    @JsonNotNull
    open var senderUserID: String,
    @JsonNotNull
    open var sentTime: Number,
    @JsonNotNull
    open var messageInfo: ZIMMessageLiteInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRepliedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 636, 13)
    }
}
open class ZIMMessageRootRepliedInfo (
    @JsonNotNull
    open var state: ZIMMessageRepliedInfoState,
    @JsonNotNull
    open var repliedCount: Number,
    @JsonNotNull
    open var senderUserID: String,
    @JsonNotNull
    open var sentTime: Number,
    open var message: ZIMMessage? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRootRepliedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 644, 13)
    }
}
open class ZIMMessageRootRepliedCountInfo (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var messageID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRootRepliedCountInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 651, 13)
    }
}
open class ZIMMessagePinStatusChangeInfo (
    @JsonNotNull
    open var pinStatus: ZIMMessagePinStatus,
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessagePinStatusChangeInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 657, 13)
    }
}
open class ZIMMessageReceivedInfo (
    @JsonNotNull
    open var isOfflineMessage: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReceivedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 661, 13)
    }
}
open class ZIMMessageMentionedInfo (
    @JsonNotNull
    open var type: ZIMMessageMentionedType,
    @JsonNotNull
    open var fromUserID: String,
    @JsonNotNull
    open var messageID: String,
    @JsonNotNull
    open var messageSeq: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageMentionedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 664, 13)
    }
}
open class ZIMConversationChangeInfo (
    @JsonNotNull
    open var event: ZIMConversationEvent,
    @JsonNotNull
    open var conversation: ZIMConversation,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationChangeInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 670, 13)
    }
}
open class ZIMMessageLiteInfo (
    @JsonNotNull
    open var type: ZIMMessageType,
    open var message: String? = null,
    open var title: String? = null,
    open var summary: String? = null,
    open var subType: Number? = null,
    open var searchedContent: String? = null,
    open var messageInfoList: UTSArray<Any>? = null,
    open var fileLocalPath: Any? = null,
    open var fileDownloadUrl: String? = null,
    open var fileName: String? = null,
    open var fileSize: Number? = null,
    open var thumbnailDownloadUrl: String? = null,
    open var thumbnailLocalPath: String? = null,
    open var largeImageDownloadUrl: String? = null,
    open var largeImageLocalPath: String? = null,
    open var originalImageWidth: Number? = null,
    open var originalImageHeight: Number? = null,
    open var thumbnailWidth: Number? = null,
    open var thumbnailHeight: Number? = null,
    open var largeImageWidth: Number? = null,
    open var largeImageHeight: Number? = null,
    open var audioDuration: Number? = null,
    open var videoDuration: Number? = null,
    open var videoFirstFrameDownloadUrl: String? = null,
    open var videoFirstFrameLocalPath: String? = null,
    open var videoFirstFrameWidth: Number? = null,
    open var videoFirstFrameHeight: Number? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageLiteInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 674, 13)
    }
}
open class ZIMMessage (
    @JsonNotNull
    open var type: ZIMMessageType,
    open var extendedData: String? = null,
    open var localExtendedData: String? = null,
    open var mentionedUserIDs: UTSArray<String>? = null,
    open var isMentionAll: Boolean? = null,
    open var message: Any? = null,
    open var title: String? = null,
    open var summary: String? = null,
    open var messageList: UTSArray<Any>? = null,
    open var combineID: String? = null,
    open var subType: Number? = null,
    open var searchedContent: String? = null,
    open var messageInfoList: UTSArray<ZIMMessageLiteInfo>? = null,
    open var fileLocalPath: Any? = null,
    open var fileDownloadUrl: String? = null,
    open var fileName: String? = null,
    open var fileSize: Number? = null,
    open var fileUID: String? = null,
    open var thumbnailDownloadUrl: String? = null,
    open var thumbnailLocalPath: String? = null,
    open var largeImageDownloadUrl: String? = null,
    open var largeImageLocalPath: String? = null,
    open var originalImageWidth: Number? = null,
    open var originalImageHeight: Number? = null,
    open var thumbnailWidth: Number? = null,
    open var thumbnailHeight: Number? = null,
    open var largeImageWidth: Number? = null,
    open var largeImageHeight: Number? = null,
    open var audioDuration: Number? = null,
    open var videoDuration: Number? = null,
    open var videoFirstFrameDownloadUrl: String? = null,
    open var videoFirstFrameLocalPath: String? = null,
    open var videoFirstFrameWidth: Number? = null,
    open var videoFirstFrameHeight: Number? = null,
    open var revokeType: ZIMRevokeType? = null,
    open var revokeStatus: ZIMMessageRevokeStatus? = null,
    open var revokeTimestamp: Number? = null,
    open var operatedUserID: String? = null,
    open var revokeExtendedData: String? = null,
    open var originalMessageType: ZIMMessageType? = null,
    open var originalTextMessageContent: String? = null,
    open var event: ZIMTipsMessageEvent? = null,
    open var operatedUser: ZIMGroupMemberSimpleInfo? = null,
    open var targetUserList: UTSArray<ZIMGroupMemberSimpleInfo>? = null,
    open var changeInfo: ZIMTipsMessageChangeInfo? = null,
    open var localMessageID: String? = null,
    open var messageID: String? = null,
    open var senderUserID: String? = null,
    open var timestamp: Number? = null,
    open var conversationID: String? = null,
    open var conversationType: ZIMConversationType? = null,
    open var direction: ZIMMessageDirection? = null,
    open var sentStatus: ZIMMessageSentStatus? = null,
    open var orderKey: Number? = null,
    open var messageSeq: Number? = null,
    open var receiptStatus: ZIMMessageReceiptStatus? = null,
    open var reactions: UTSArray<ZIMMessageReaction>? = null,
    open var isUserInserted: Boolean? = null,
    open var isServerMessage: Boolean? = null,
    open var isBroadcastMessage: Boolean? = null,
    open var isGroupTargetedMessage: Boolean? = null,
    open var editorUserID: String? = null,
    open var editedTime: Number? = null,
    open var pinnedUserID: String? = null,
    open var pinnedTime: Number? = null,
    open var rootRepliedCount: Number? = null,
    open var repliedInfo: ZIMMessageRepliedInfo? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessage", "uni_modules/zego-zim-uts/utssdk/interface.uts", 734, 13)
    }
}
open class ZIMTipsMessageChangeInfo (
    @JsonNotNull
    open var type: ZIMTipsMessageChangeInfoType,
    open var groupDataFlag: Number? = null,
    open var groupName: String? = null,
    open var groupAvatarUrl: String? = null,
    open var groupNotice: String? = null,
    open var groupMutedInfo: ZIMGroupMuteInfo? = null,
    open var memberRole: Number? = null,
    open var muteExpiredTime: Number? = null,
    open var groupNewOwner: ZIMGroupMemberSimpleInfo? = null,
    open var isPinned: Boolean? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMTipsMessageChangeInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 843, 13)
    }
}
open class ZIMMessageReceiptInfo (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var messageID: String,
    @JsonNotNull
    open var status: ZIMMessageReceiptStatus,
    @JsonNotNull
    open var readMemberCount: Number,
    @JsonNotNull
    open var unreadMemberCount: Number,
    @JsonNotNull
    open var isSelfOperated: Boolean = false,
    @JsonNotNull
    open var readTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReceiptInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 864, 13)
    }
}
open class ZIMMessageReaction (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var messageID: String,
    @JsonNotNull
    open var reactionType: String,
    @JsonNotNull
    open var isSelfIncluded: Boolean = false,
    @JsonNotNull
    open var totalCount: Number,
    @JsonNotNull
    open var userList: UTSArray<ZIMMessageReactionUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReaction", "uni_modules/zego-zim-uts/utssdk/interface.uts", 874, 13)
    }
}
open class ZIMMessageReactionUserInfo (
    @JsonNotNull
    open var userID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReactionUserInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 883, 13)
    }
}
open class ZIMMessageSentStatusChangeInfo (
    @JsonNotNull
    open var reason: String,
    @JsonNotNull
    open var status: ZIMMessageSentStatus,
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSentStatusChangeInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 886, 13)
    }
}
open class ZIMConversationQueryConfig (
    @JsonNotNull
    open var count: Number,
    open var nextConversation: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 891, 13)
    }
}
open class ZIMConversationTotalUnreadMessageCountQueryConfig (
    @JsonNotNull
    open var marks: UTSArray<Number>,
    @JsonNotNull
    open var conversationTypes: UTSArray<ZIMConversationType>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationTotalUnreadMessageCountQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 898, 13)
    }
}
open class ZIMConversationFilterOption (
    @JsonNotNull
    open var marks: UTSArray<Number>,
    @JsonNotNull
    open var conversationTypes: UTSArray<ZIMConversationType>,
    @JsonNotNull
    open var isOnlyUnreadConversation: Boolean = false,
    @JsonNotNull
    open var pinnedFilter: ZIMConversationPinnedFilter,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationFilterOption", "uni_modules/zego-zim-uts/utssdk/interface.uts", 902, 13)
    }
}
open class ZIMConversationDeleteConfig (
    @JsonNotNull
    open var isAlsoDeleteServerConversation: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationDeleteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 908, 13)
    }
}
open class ZIMVoIPConfig (
    @JsonNotNull
    open var iOSVoIPHandleType: ZIMCXHandleType,
    @JsonNotNull
    open var iOSVoIPHandleValue: String,
    @JsonNotNull
    open var iOSVoIPHasVideo: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMVoIPConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 911, 13)
    }
}
open class ZIMOfflinePushPrivateMessageTemplate (
    @JsonNotNull
    open var templateID: String,
    @JsonNotNull
    open var titleParameters: String,
    @JsonNotNull
    open var contentParameters: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMOfflinePushPrivateMessageTemplate", "uni_modules/zego-zim-uts/utssdk/interface.uts", 916, 13)
    }
}
open class ZIMPushConfig (
    @JsonNotNull
    open var title: String,
    @JsonNotNull
    open var content: String,
    open var payload: String? = null,
    open var resourcesID: String? = null,
    open var badgeIncrement: Number? = null,
    open var enableBadge: Boolean? = null,
    open var voIPConfig: ZIMVoIPConfig? = null,
    open var privateMessageTemplate: ZIMOfflinePushPrivateMessageTemplate? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMPushConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 921, 13)
    }
}
open class ZIMMessageSendConfig (
    @JsonNotNull
    open var priority: ZIMMessagePriority,
    open var hasReceipt: Boolean? = null,
    open var isRetrySend: Boolean? = null,
    open var isNotifyMentionedUsers: Boolean? = null,
    open var disableUnreadMessageCount: Boolean? = null,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSendConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 931, 13)
    }
}
open class ZIMMessageEditConfig (
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageEditConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 939, 13)
    }
}
open class ZIMSendingMessageCancelConfig (
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMSendingMessageCancelConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 940, 13)
    }
}
open class ZIMMessageRepliedListQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRepliedListQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 941, 13)
    }
}
open class ZIMMessageRepliedListQueriedResult (
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var rootRepliedInfo: ZIMMessageRootRepliedInfo,
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRepliedListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 945, 13)
    }
}
open class ZIMMessageDeleteConfig (
    @JsonNotNull
    open var isAlsoDeleteServerMessage: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageDeleteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 950, 13)
    }
}
open class ZIMMessageQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var reverse: Boolean = false,
    open var nextMessage: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 953, 13)
    }
}
open class ZIMGroupMessageReceiptMemberQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMessageReceiptMemberQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 961, 13)
    }
}
open class ZIMMessageRevokeConfig (
    @JsonNotNull
    open var revokeExtendedData: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRevokeConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 965, 13)
    }
}
open class ZIMMessageReactionUserQueryConfig (
    @JsonNotNull
    open var reactionType: String,
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReactionUserQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 969, 13)
    }
}
open class ZIMMessageReactionAddedResult (
    @JsonNotNull
    open var reaction: ZIMMessageReaction,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReactionAddedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 974, 13)
    }
}
open class ZIMMessageReactionDeletedResult (
    @JsonNotNull
    open var reaction: ZIMMessageReaction,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReactionDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 977, 13)
    }
}
open class ZIMMessageReactionUserListQueriedResult (
    @JsonNotNull
    open var totalCount: Number,
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var reactionType: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMMessageReactionUserInfo>,
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReactionUserListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 980, 13)
    }
}
open class ZIMConversationQueriedResult (
    @JsonNotNull
    open var conversation: ZIMConversation,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 987, 13)
    }
}
open class ZIMConversationListQueriedResult (
    @JsonNotNull
    open var conversationList: UTSArray<ZIMConversation>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 990, 13)
    }
}
open class ZIMConversationPinnedListQueriedResult (
    @JsonNotNull
    open var conversationList: UTSArray<ZIMConversation>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationPinnedListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 993, 13)
    }
}
open class ZIMConversationDeletedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 996, 13)
    }
}
open class ZIMConversationNotificationStatusSetResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationNotificationStatusSetResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1000, 13)
    }
}
open class ZIMCombineMessageDetailQueriedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCombineMessageDetailQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1004, 13)
    }
}
open class ZIMPinnedMessageListQueriedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMPinnedMessageListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1007, 13)
    }
}
open class ZIMConversationDraftSetResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationDraftSetResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1010, 13)
    }
}
open class ZIMConversationPinnedStateUpdatedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationPinnedStateUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1014, 13)
    }
}
open class ZIMConversationUnreadMessageCountClearedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationUnreadMessageCountClearedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1018, 13)
    }
}
open class ZIMConversationMarkSetResult (
    @JsonNotNull
    open var failedConversationInfos: UTSArray<ZIMConversationBaseInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationMarkSetResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1022, 13)
    }
}
open class ZIMConversationTotalUnreadMessageCountQueriedResult (
    @JsonNotNull
    open var unreadMessageCount: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationTotalUnreadMessageCountQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1025, 13)
    }
}
open class ZIMMessageDeletedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1028, 13)
    }
}
open class ZIMMessageSentResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1032, 13)
    }
}
open class ZIMMessageEditedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageEditedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1035, 13)
    }
}
open class ZIMMessageQueriedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1038, 13)
    }
}
open class ZIMFileCacheQueryConfig (
    @JsonNotNull
    open var endTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFileCacheQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1043, 13)
    }
}
open class ZIMFileCacheClearConfig (
    @JsonNotNull
    open var endTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFileCacheClearConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1046, 13)
    }
}
open class ZIMMessageImportConfig (
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageImportConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1049, 13)
    }
}
open class ZIMMessageExportConfig (
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageExportConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1050, 13)
    }
}
open class ZIMMediaDownloadConfig (
    @JsonNotNull
    open var messageInfoIndex: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMediaDownloadConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1051, 13)
    }
}
open class ZIMFileCacheQueriedResult (
    @JsonNotNull
    open var totalFileSize: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFileCacheQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1054, 13)
    }
}
open class ZIMMediaDownloadedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMediaDownloadedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1057, 13)
    }
}
typealias ZIMMessageImportingProgress = (importedMessageCount: Number, totalMessageCount: Number) -> Unit
typealias ZIMMessageExportingProgress = (exportedMessageCount: Number, totalMessageCount: Number) -> Unit
typealias ZIMMediaDownloadingProgress = (message: ZIMMessage, currentFileSize: Number, totalFileSize: Number) -> Unit
open class ZIMMessageSendNotification (
    open var onMessageAttached: (message: ZIMMessage) -> Unit,
    open var onMediaUploadingProgress: ((message: ZIMMessage, currentFileSize: Number, totalFileSize: Number) -> Unit)? = null,
    open var onMultipleMediaUploadingProgress: ((message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number) -> Unit)? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSendNotification", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1063, 13)
    }
}
open class ZIMMessageInsertedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageInsertedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1068, 13)
    }
}
open class ZIMMessageLocalExtendedDataUpdatedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageLocalExtendedDataUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1071, 13)
    }
}
open class ZIMConversationMessageReceiptReadSentResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationMessageReceiptReadSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1074, 13)
    }
}
open class ZIMMessageReceiptsReadSentResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var errorMessageIDs: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReceiptsReadSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1078, 13)
    }
}
open class ZIMMessageReceiptsInfoQueriedResult (
    @JsonNotNull
    open var infos: UTSArray<ZIMMessageReceiptInfo>,
    @JsonNotNull
    open var errorMessageIDs: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageReceiptsInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1083, 13)
    }
}
open class ZIMGroupMessageReceiptMemberListQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMessageReceiptMemberListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1087, 13)
    }
}
open class ZIMMessageRevokedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageRevokedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1092, 13)
    }
}
open class ZIMRoomMemberQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var memberList: UTSArray<ZIMUserInfo>,
    @JsonNotNull
    open var nextFlag: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1095, 13)
    }
}
open class ZIMRoomMembersQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var memberList: UTSArray<ZIMRoomMemberInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMembersQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1100, 13)
    }
}
open class ZIMRoomInfo (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var roomName: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1105, 13)
    }
}
open class ZIMRoomFullInfo (
    @JsonNotNull
    open var baseInfo: ZIMRoomInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomFullInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1109, 13)
    }
}
open class ZIMRoomMemberInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var userAvatarUrl: String,
    @JsonNotNull
    open var userExtendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1112, 13)
    }
}
open class ZIMRoomAttributesUpdateInfo (
    @JsonNotNull
    open var action: ZIMRoomAttributesUpdateAction,
    @JsonNotNull
    open var roomAttributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesUpdateInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1118, 13)
    }
}
open class ZIMRoomMemberQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1122, 13)
    }
}
open class ZIMRoomAdvancedConfig (
    @JsonNotNull
    open var roomAttributes: UTSJSONObject,
    @JsonNotNull
    open var roomDestroyDelayTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAdvancedConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1126, 13)
    }
}
open class ZIMRoomAttributesDeleteConfig (
    @JsonNotNull
    open var isForce: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesDeleteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1130, 13)
    }
}
open class ZIMRoomAttributesSetConfig (
    @JsonNotNull
    open var isForce: Boolean = false,
    @JsonNotNull
    open var isUpdateOwner: Boolean = false,
    @JsonNotNull
    open var isDeleteAfterOwnerLeft: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesSetConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1133, 13)
    }
}
open class ZIMRoomAttributesBatchOperationConfig (
    @JsonNotNull
    open var isForce: Boolean = false,
    @JsonNotNull
    open var isUpdateOwner: Boolean = false,
    @JsonNotNull
    open var isDeleteAfterOwnerLeft: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesBatchOperationConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1138, 13)
    }
}
open class ZIMRoomCreatedResult (
    @JsonNotNull
    open var roomInfo: ZIMRoomFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomCreatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1143, 13)
    }
}
open class ZIMRoomEnteredResult (
    @JsonNotNull
    open var roomInfo: ZIMRoomFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomEnteredResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1146, 13)
    }
}
open class ZIMRoomJoinedResult (
    @JsonNotNull
    open var roomInfo: ZIMRoomFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomJoinedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1149, 13)
    }
}
open class ZIMRoomSwitchedResult (
    @JsonNotNull
    open var roomInfo: ZIMRoomFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomSwitchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1152, 13)
    }
}
open class ZIMRoomLeftResult (
    @JsonNotNull
    open var roomID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomLeftResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1155, 13)
    }
}
open class ZIMRoomAllLeftResult (
    @JsonNotNull
    open var roomIDs: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAllLeftResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1158, 13)
    }
}
open class ZIMRoomAttributesBatchOperatedResult (
    @JsonNotNull
    open var roomID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesBatchOperatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1161, 13)
    }
}
open class ZIMRoomOnlineMemberCountQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var count: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomOnlineMemberCountQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1164, 13)
    }
}
open class ZIMRoomAttributesOperatedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var errorKeys: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesOperatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1168, 13)
    }
}
open class ZIMRoomAttributesQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var roomAttributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomAttributesQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1172, 13)
    }
}
open class ZIMRoomMemberAttributesInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var attributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1176, 13)
    }
}
open class ZIMRoomMemberAttributesOperatedInfo (
    @JsonNotNull
    open var attributesInfo: ZIMRoomMemberAttributesInfo,
    @JsonNotNull
    open var errorKeys: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesOperatedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1180, 13)
    }
}
open class ZIMRoomMemberAttributesUpdateInfo (
    @JsonNotNull
    open var attributesInfo: ZIMRoomMemberAttributesInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesUpdateInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1184, 13)
    }
}
open class ZIMRoomMemberAttributesSetConfig (
    @JsonNotNull
    open var isDeleteAfterOwnerLeft: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesSetConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1187, 13)
    }
}
open class ZIMRoomMemberAttributesQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1190, 13)
    }
}
open class ZIMRoomOperatedInfo (
    @JsonNotNull
    open var userID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomOperatedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1194, 13)
    }
}
open class ZIMRoomMembersAttributesOperatedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var infos: UTSArray<ZIMRoomMemberAttributesOperatedInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMembersAttributesOperatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1197, 13)
    }
}
open class ZIMRoomMembersAttributesQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var infos: UTSArray<ZIMRoomMemberAttributesInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMembersAttributesQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1202, 13)
    }
}
open class ZIMRoomMemberAttributesListQueriedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var infos: UTSArray<ZIMRoomMemberAttributesInfo>,
    @JsonNotNull
    open var nextFlag: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMRoomMemberAttributesListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1206, 13)
    }
}
open class ZIMGroupInfo (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupName: String,
    @JsonNotNull
    open var groupAvatarUrl: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1211, 13)
    }
}
open class ZIMGroupMuteInfo (
    @JsonNotNull
    open var mode: ZIMGroupMuteMode,
    @JsonNotNull
    open var expiredTime: Number,
    @JsonNotNull
    open var roles: UTSArray<Number>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMuteInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1216, 13)
    }
}
open class ZIMGroupVerifyInfo (
    @JsonNotNull
    open var joinMode: ZIMGroupJoinMode,
    @JsonNotNull
    open var inviteMode: ZIMGroupInviteMode,
    @JsonNotNull
    open var beInviteMode: ZIMGroupBeInviteMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupVerifyInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1221, 13)
    }
}
open class ZIMGroupApplicationInfo (
    @JsonNotNull
    open var type: ZIMGroupApplicationType,
    @JsonNotNull
    open var state: ZIMGroupApplicationState,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var updateTime: Number,
    @JsonNotNull
    open var wording: String,
    @JsonNotNull
    open var applyUser: ZIMUserInfo,
    @JsonNotNull
    open var groupInfo: ZIMGroupInfo,
    open var operatedUser: ZIMGroupMemberSimpleInfo? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupApplicationInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1226, 13)
    }
}
open class ZIMGroupFullInfo (
    @JsonNotNull
    open var baseInfo: ZIMGroupInfo,
    @JsonNotNull
    open var groupAlias: String,
    @JsonNotNull
    open var groupNotice: String,
    @JsonNotNull
    open var groupAttributes: UTSJSONObject,
    @JsonNotNull
    open var notificationStatus: ZIMGroupMessageNotificationStatus,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var maxMemberCount: Number,
    @JsonNotNull
    open var mutedInfo: ZIMGroupMuteInfo,
    @JsonNotNull
    open var verifyInfo: ZIMGroupVerifyInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupFullInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1236, 13)
    }
}
open class ZIMGroup (
    @JsonNotNull
    open var baseInfo: ZIMGroupInfo,
    @JsonNotNull
    open var groupAlias: String,
    @JsonNotNull
    open var notificationStatus: ZIMGroupMessageNotificationStatus,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroup", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1247, 13)
    }
}
open class ZIMGroupMemberInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var userAvatarUrl: String,
    @JsonNotNull
    open var memberRole: Number,
    @JsonNotNull
    open var memberNickname: String,
    @JsonNotNull
    open var muteExpiredTime: Number,
    @JsonNotNull
    open var groupEnterInfo: ZIMGroupEnterInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1252, 13)
    }
}
open class ZIMGroupMemberSimpleInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var userAvatarUrl: String,
    @JsonNotNull
    open var memberNickname: String,
    @JsonNotNull
    open var memberRole: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberSimpleInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1261, 13)
    }
}
open class ZIMGroupEnterInfo (
    @JsonNotNull
    open var enterTime: Number,
    @JsonNotNull
    open var enterType: ZIMGroupEnterType,
    open var operatedUser: ZIMGroupMemberSimpleInfo? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupEnterInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1268, 13)
    }
}
open class ZIMGroupOperatedInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var memberRole: Number,
    @JsonNotNull
    open var memberNickname: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupOperatedInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1273, 13)
    }
}
open class ZIMGroupMuteConfig (
    @JsonNotNull
    open var mode: ZIMGroupMuteMode,
    @JsonNotNull
    open var duration: Number,
    @JsonNotNull
    open var roles: UTSArray<Number>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMuteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1279, 13)
    }
}
open class ZIMGroupMemberMuteConfig (
    @JsonNotNull
    open var duration: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberMuteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1284, 13)
    }
}
open class ZIMGroupMutedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var isMute: Boolean = false,
    @JsonNotNull
    open var mutedInfo: ZIMGroupMuteInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMutedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1287, 13)
    }
}
open class ZIMGroupMembersMutedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var isMute: Boolean = false,
    @JsonNotNull
    open var duration: Number,
    @JsonNotNull
    open var mutedUserIDs: UTSArray<String>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMembersMutedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1292, 13)
    }
}
open class ZIMGroupMemberMutedListQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberMutedListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1299, 13)
    }
}
open class ZIMGroupJoinModeUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var mode: ZIMGroupJoinMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinModeUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1304, 13)
    }
}
open class ZIMGroupInviteModeUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var mode: ZIMGroupInviteMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteModeUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1308, 13)
    }
}
open class ZIMGroupBeInviteModeUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var mode: ZIMGroupBeInviteMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupBeInviteModeUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1312, 13)
    }
}
open class ZIMGroupJoinApplicationSendConfig (
    @JsonNotNull
    open var wording: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationSendConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1316, 13)
    }
}
open class ZIMGroupJoinApplicationSentResult (
    @JsonNotNull
    open var groupID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1320, 13)
    }
}
open class ZIMGroupJoinApplicationAcceptConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationAcceptConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1323, 13)
    }
}
open class ZIMGroupJoinApplicationAcceptedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationAcceptedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1326, 13)
    }
}
open class ZIMGroupJoinApplicationRejectConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationRejectConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1330, 13)
    }
}
open class ZIMGroupJoinApplicationRejectedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinApplicationRejectedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1333, 13)
    }
}
open class ZIMGroupInviteApplicationSendConfig (
    @JsonNotNull
    open var wording: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationSendConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1337, 13)
    }
}
open class ZIMGroupInviteApplicationsSentResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationsSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1341, 13)
    }
}
open class ZIMGroupInviteApplicationAcceptConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationAcceptConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1345, 13)
    }
}
open class ZIMGroupInviteApplicationAcceptedResult (
    @JsonNotNull
    open var groupInfo: ZIMGroupFullInfo,
    @JsonNotNull
    open var inviterUserID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationAcceptedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1348, 13)
    }
}
open class ZIMGroupInviteApplicationRejectConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationRejectConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1352, 13)
    }
}
open class ZIMGroupInviteApplicationRejectedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var inviterUserID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInviteApplicationRejectedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1355, 13)
    }
}
open class ZIMGroupApplicationListQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupApplicationListQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1359, 13)
    }
}
open class ZIMGroupApplicationListQueriedResult (
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var applicationList: UTSArray<ZIMGroupApplicationInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupApplicationListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1363, 13)
    }
}
open class ZIMGroupAttributesUpdateInfo (
    @JsonNotNull
    open var action: ZIMGroupAttributesUpdateAction,
    @JsonNotNull
    open var groupAttributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAttributesUpdateInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1367, 13)
    }
}
open class ZIMGroupAdvancedConfig (
    @JsonNotNull
    open var groupNotice: String,
    @JsonNotNull
    open var groupAttributes: UTSJSONObject,
    @JsonNotNull
    open var maxMemberCount: Number,
    @JsonNotNull
    open var joinMode: ZIMGroupJoinMode,
    @JsonNotNull
    open var inviteMode: ZIMGroupInviteMode,
    @JsonNotNull
    open var beInviteMode: ZIMGroupBeInviteMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAdvancedConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1371, 13)
    }
}
open class ZIMGroupMemberQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1379, 13)
    }
}
open class ZIMGroupLeftResult (
    @JsonNotNull
    open var groupID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupLeftResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1383, 13)
    }
}
open class ZIMGroupDismissedResult (
    @JsonNotNull
    open var groupID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupDismissedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1386, 13)
    }
}
open class ZIMGroupCreatedResult (
    @JsonNotNull
    open var groupInfo: ZIMGroupFullInfo,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupCreatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1389, 13)
    }
}
open class ZIMGroupJoinedResult (
    @JsonNotNull
    open var groupInfo: ZIMGroupFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupJoinedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1394, 13)
    }
}
open class ZIMGroupInfoQueriedResult (
    @JsonNotNull
    open var groupInfo: ZIMGroupFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1397, 13)
    }
}
open class ZIMGroupListQueriedResult (
    @JsonNotNull
    open var groupList: UTSArray<ZIMGroup>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1400, 13)
    }
}
open class ZIMGroupNameUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupName: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupNameUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1403, 13)
    }
}
open class ZIMGroupAvatarUrlUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupAvatarUrl: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAvatarUrlUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1407, 13)
    }
}
open class ZIMGroupNoticeUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupNotice: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupNoticeUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1411, 13)
    }
}
open class ZIMGroupAttributesOperatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var errorKeys: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAttributesOperatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1415, 13)
    }
}
open class ZIMGroupAttributesQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupAttributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAttributesQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1419, 13)
    }
}
open class ZIMGroupAliasUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupAlias: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupAliasUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1423, 13)
    }
}
open class ZIMGroupUsersInvitedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupUsersInvitedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1427, 13)
    }
}
open class ZIMGroupOwnerTransferredResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var toUserID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupOwnerTransferredResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1432, 13)
    }
}
open class ZIMGroupMemberKickedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var kickedUserIDs: UTSArray<String>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberKickedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1436, 13)
    }
}
open class ZIMGroupMemberListQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1441, 13)
    }
}
open class ZIMGroupMemberInfoQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userInfo: ZIMGroupMemberInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1446, 13)
    }
}
open class ZIMGroupMemberNicknameUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var forUserID: String,
    @JsonNotNull
    open var nickname: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberNicknameUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1450, 13)
    }
}
open class ZIMGroupMemberRoleUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var forUserID: String,
    @JsonNotNull
    open var role: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberRoleUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1455, 13)
    }
}
open class ZIMGroupMemberCountQueriedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var count: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberCountQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1460, 13)
    }
}
open class ZIMCallUserInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var state: ZIMCallUserState,
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallUserInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1464, 13)
    }
}
open class ZIMCallInfo (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var caller: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var state: ZIMCallState,
    @JsonNotNull
    open var extendedData: String,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var endTime: Number,
    @JsonNotNull
    open var callUserList: UTSArray<ZIMCallUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1469, 13)
    }
}
open class ZIMCallInviteConfig (
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var timeout: Number,
    @JsonNotNull
    open var extendedData: String,
    open var enableNotReceivedCheck: Boolean? = null,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallInviteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1479, 13)
    }
}
open class ZIMCallCancelConfig (
    @JsonNotNull
    open var extendedData: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallCancelConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1486, 13)
    }
}
open class ZIMCallAcceptConfig (
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallAcceptConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1490, 13)
    }
}
open class ZIMCallRejectConfig (
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallRejectConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1493, 13)
    }
}
open class ZIMCallingInviteConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallingInviteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1496, 13)
    }
}
open class ZIMCallQuitConfig (
    @JsonNotNull
    open var extendedData: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallQuitConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1499, 13)
    }
}
open class ZIMCallEndConfig (
    @JsonNotNull
    open var extendedData: String,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallEndConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1503, 13)
    }
}
open class ZIMCallJoinConfig (
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallJoinConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1507, 13)
    }
}
open class ZIMCallInvitationQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallInvitationQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1510, 13)
    }
}
open class ZIMCallInvitationSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var timeout: Number,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallInvitationSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1514, 13)
    }
}
open class ZIMCallCancelSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var errorInvitees: UTSArray<String>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallCancelSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1519, 13)
    }
}
open class ZIMCallAcceptanceSentResult (
    @JsonNotNull
    open var callID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallAcceptanceSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1523, 13)
    }
}
open class ZIMCallRejectionSentResult (
    @JsonNotNull
    open var callID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallRejectionSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1526, 13)
    }
}
open class ZIMCallingInvitationSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallingInvitationSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1529, 13)
    }
}
open class ZIMCallQuitSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var acceptTime: Number,
    @JsonNotNull
    open var quitTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallQuitSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1533, 13)
    }
}
open class ZIMCallEndSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var acceptTime: Number,
    @JsonNotNull
    open var endTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallEndSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1539, 13)
    }
}
open class ZIMCallJoinSentResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var joinTime: Number,
    @JsonNotNull
    open var extendedData: String,
    @JsonNotNull
    open var callUserList: UTSArray<ZIMCallUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallJoinSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1545, 13)
    }
}
open class ZIMCallInvitationListQueriedResult (
    @JsonNotNull
    open var callList: UTSArray<ZIMCallInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMCallInvitationListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1552, 13)
    }
}
open class ZIMConversationSearchConfig (
    @JsonNotNull
    open var keywords: UTSArray<String>,
    @JsonNotNull
    open var senderUserIDs: UTSArray<String>,
    @JsonNotNull
    open var messageTypes: UTSArray<ZIMMessageType>,
    @JsonNotNull
    open var subMessageTypes: UTSArray<Number>,
    @JsonNotNull
    open var startTime: Number,
    @JsonNotNull
    open var endTime: Number,
    @JsonNotNull
    open var totalConversationCount: Number,
    @JsonNotNull
    open var conversationMessageCount: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationSearchConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1556, 13)
    }
}
open class ZIMMessageSearchConfig (
    @JsonNotNull
    open var keywords: UTSArray<String>,
    @JsonNotNull
    open var senderUserIDs: UTSArray<String>,
    @JsonNotNull
    open var messageTypes: UTSArray<ZIMMessageType>,
    @JsonNotNull
    open var subMessageTypes: UTSArray<Number>,
    @JsonNotNull
    open var startTime: Number,
    @JsonNotNull
    open var endTime: Number,
    @JsonNotNull
    open var order: ZIMMessageOrder,
    @JsonNotNull
    open var count: Number,
    open var nextMessage: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSearchConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1567, 13)
    }
}
open class ZIMGroupSearchConfig (
    @JsonNotNull
    open var keywords: UTSArray<String>,
    @JsonNotNull
    open var isAlsoMatchGroupMemberUserName: Boolean = false,
    @JsonNotNull
    open var isAlsoMatchGroupMemberNickname: Boolean = false,
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupSearchConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1581, 13)
    }
}
open class ZIMGroupMemberSearchConfig (
    @JsonNotNull
    open var keywords: UTSArray<String>,
    @JsonNotNull
    open var isAlsoMatchGroupMemberNickname: Boolean = false,
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMemberSearchConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1588, 13)
    }
}
open class ZIMConversationSearchInfo (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var totalMessageCount: Number,
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationSearchInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1594, 13)
    }
}
open class ZIMGroupSearchInfo (
    @JsonNotNull
    open var groupInfo: ZIMGroupInfo,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupSearchInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1600, 13)
    }
}
open class ZIMConversationsSearchedResult (
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var conversationSearchInfoList: UTSArray<ZIMConversationSearchInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMConversationsSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1604, 13)
    }
}
open class ZIMMessagesGlobalSearchedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
    open var nextMessage: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessagesGlobalSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1608, 13)
    }
}
open class ZIMMessagesSearchedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
    open var nextMessage: String? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessagesSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1612, 13)
    }
}
open class ZIMGroupsSearchedResult (
    @JsonNotNull
    open var groupSearchInfoList: UTSArray<ZIMGroupSearchInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupsSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1618, 13)
    }
}
open class ZIMGroupMembersSearchedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMGroupMembersSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1622, 13)
    }
}
open class ZIMFriendInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var userName: String,
    @JsonNotNull
    open var userAvatarUrl: String,
    @JsonNotNull
    open var wording: String,
    @JsonNotNull
    open var friendAlias: String,
    @JsonNotNull
    open var friendAttributes: UTSJSONObject,
    @JsonNotNull
    open var createTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1627, 13)
    }
}
open class ZIMFriendApplicationInfo (
    @JsonNotNull
    open var applyUser: ZIMUserInfo,
    @JsonNotNull
    open var wording: String,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var updateTime: Number,
    @JsonNotNull
    open var type: ZIMFriendApplicationType,
    @JsonNotNull
    open var state: ZIMFriendApplicationState,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1636, 13)
    }
}
open class ZIMFriendAddConfig (
    @JsonNotNull
    open var wording: String,
    @JsonNotNull
    open var friendAlias: String,
    @JsonNotNull
    open var friendAttributes: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendAddConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1644, 13)
    }
}
open class ZIMFriendAddedResult (
    @JsonNotNull
    open var friendInfo: ZIMFriendInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendAddedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1649, 13)
    }
}
open class ZIMFriendApplicationSendConfig (
    @JsonNotNull
    open var wording: String,
    @JsonNotNull
    open var friendAlias: String,
    @JsonNotNull
    open var friendAttributes: UTSJSONObject,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationSendConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1652, 13)
    }
}
open class ZIMFriendApplicationSentResult (
    @JsonNotNull
    open var applicationInfo: ZIMFriendApplicationInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationSentResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1658, 13)
    }
}
open class ZIMFriendDeleteConfig (
    @JsonNotNull
    open var type: ZIMFriendDeleteType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendDeleteConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1661, 13)
    }
}
open class ZIMFriendsDeletedResult (
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendsDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1664, 13)
    }
}
open class ZIMFriendRelationCheckConfig (
    @JsonNotNull
    open var type: ZIMFriendRelationCheckType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendRelationCheckConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1667, 13)
    }
}
open class ZIMFriendRelationInfo (
    @JsonNotNull
    open var userID: String,
    @JsonNotNull
    open var type: ZIMUserRelationType,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendRelationInfo", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1670, 13)
    }
}
open class ZIMFriendsRelationCheckedResult (
    @JsonNotNull
    open var relationInfos: UTSArray<ZIMFriendRelationInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendsRelationCheckedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1674, 13)
    }
}
open class ZIMFriendAliasUpdatedResult (
    @JsonNotNull
    open var friendInfo: ZIMFriendInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendAliasUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1678, 13)
    }
}
open class ZIMFriendAttributesUpdatedResult (
    @JsonNotNull
    open var friendInfo: ZIMFriendInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendAttributesUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1681, 13)
    }
}
open class ZIMFriendApplicationAcceptConfig (
    @JsonNotNull
    open var friendAlias: String,
    @JsonNotNull
    open var friendAttributes: UTSJSONObject,
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationAcceptConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1684, 13)
    }
}
open class ZIMFriendApplicationAcceptedResult (
    @JsonNotNull
    open var friendInfo: ZIMFriendInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationAcceptedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1689, 13)
    }
}
open class ZIMFriendApplicationRejectConfig (
    open var pushConfig: ZIMPushConfig? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationRejectConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1692, 13)
    }
}
open class ZIMFriendApplicationRejectedResult (
    @JsonNotNull
    open var userInfo: ZIMUserInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationRejectedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1695, 13)
    }
}
open class ZIMFriendListQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendListQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1698, 13)
    }
}
open class ZIMFriendsInfoQueriedResult (
    @JsonNotNull
    open var friendInfos: UTSArray<ZIMFriendInfo>,
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendsInfoQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1702, 13)
    }
}
open class ZIMFriendListQueriedResult (
    @JsonNotNull
    open var friendList: UTSArray<ZIMFriendInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1706, 13)
    }
}
open class ZIMFriendApplicationListQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationListQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1710, 13)
    }
}
open class ZIMFriendApplicationListQueriedResult (
    @JsonNotNull
    open var applicationList: UTSArray<ZIMFriendApplicationInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendApplicationListQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1714, 13)
    }
}
open class ZIMFriendSearchConfig (
    @JsonNotNull
    open var keywords: UTSArray<String>,
    @JsonNotNull
    open var isAlsoMatchFriendAlias: Boolean = false,
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendSearchConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1718, 13)
    }
}
open class ZIMFriendsSearchedResult (
    @JsonNotNull
    open var nextFlag: Number,
    @JsonNotNull
    open var friendInfoList: UTSArray<ZIMFriendInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMFriendsSearchedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1724, 13)
    }
}
open class ZIMBlacklistUsersAddedResult (
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMBlacklistUsersAddedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1728, 13)
    }
}
open class ZIMBlacklistUsersRemovedResult (
    @JsonNotNull
    open var errorUserList: UTSArray<ZIMErrorUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMBlacklistUsersRemovedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1731, 13)
    }
}
open class ZIMBlacklistQueryConfig (
    @JsonNotNull
    open var count: Number,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMBlacklistQueryConfig", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1734, 13)
    }
}
open class ZIMBlacklistQueriedResult (
    @JsonNotNull
    open var blacklist: UTSArray<ZIMUserInfo>,
    @JsonNotNull
    open var nextFlag: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMBlacklistQueriedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1738, 13)
    }
}
open class ZIMBlacklistCheckedResult (
    @JsonNotNull
    open var isUserInBlacklist: Boolean = false,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMBlacklistCheckedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1742, 13)
    }
}
open class ZIMEventOfConnectionStateChangedResult (
    @JsonNotNull
    open var state: ZIMConnectionState,
    @JsonNotNull
    open var event: ZIMConnectionEvent,
    @JsonNotNull
    open var extendedData: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConnectionStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1745, 13)
    }
}
open class ZIMEventOfTokenWillExpireResult (
    @JsonNotNull
    open var second: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfTokenWillExpireResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1750, 13)
    }
}
open class ZIMEventOfUserInfoUpdatedResult (
    @JsonNotNull
    open var info: ZIMUserFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfUserInfoUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1753, 13)
    }
}
open class ZIMEventOfUserStatusUpdatedResult (
    @JsonNotNull
    open var userStatusList: UTSArray<ZIMUserStatus>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfUserStatusUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1756, 13)
    }
}
open class ZIMEventOfUserRuleUpdatedResult (
    @JsonNotNull
    open var userRule: ZIMUserRule,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfUserRuleUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1759, 13)
    }
}
open class ZIMEventOfConversationsAllDeletedResult (
    @JsonNotNull
    open var count: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConversationsAllDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1762, 13)
    }
}
open class ZIMEventOfConversationChangedResult (
    @JsonNotNull
    open var infoList: UTSArray<ZIMConversationChangeInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConversationChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1765, 13)
    }
}
open class ZIMEventOfConversationSyncStateChangedResult (
    @JsonNotNull
    open var state: ZIMConversationSyncState,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConversationSyncStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1768, 13)
    }
}
open class ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult (
    @JsonNotNull
    open var totalUnreadMessageCount: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1771, 13)
    }
}
open class ZIMEventOfMessageEditedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageEditedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1774, 13)
    }
}
open class ZIMEventOfConversationMessageReceivedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
    @JsonNotNull
    open var fromConversationID: String,
    @JsonNotNull
    open var info: ZIMMessageReceivedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfConversationMessageReceivedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1777, 13)
    }
}
open class ZIMEventOfBroadcastMessageReceivedResult (
    @JsonNotNull
    open var message: ZIMMessage,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfBroadcastMessageReceivedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1782, 13)
    }
}
open class ZIMEventOfMessageReceiptChangedResult (
    @JsonNotNull
    open var infos: UTSArray<ZIMMessageReceiptInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageReceiptChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1785, 13)
    }
}
open class ZIMEventOfMessageRevokeReceivedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageRevokeReceivedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1788, 13)
    }
}
open class ZIMEventOfMessageReactionsChangedResult (
    @JsonNotNull
    open var reactions: UTSArray<ZIMMessageReaction>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageReactionsChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1791, 13)
    }
}
open class ZIMEventOfMessageRepliedCountChangedResult (
    @JsonNotNull
    open var infos: UTSArray<ZIMMessageRootRepliedCountInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageRepliedCountChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1794, 13)
    }
}
open class ZIMEventOfMessageRepliedInfoChangedResult (
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageRepliedInfoChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1797, 13)
    }
}
open class ZIMEventOfMessagePinStatusChangedResult (
    @JsonNotNull
    open var infos: UTSArray<ZIMMessagePinStatusChangeInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessagePinStatusChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1800, 13)
    }
}
open class ZIMEventOfMessageDeletedResult (
    @JsonNotNull
    open var conversationID: String,
    @JsonNotNull
    open var conversationType: ZIMConversationType,
    @JsonNotNull
    open var isDeleteConversationAllMessage: Boolean = false,
    @JsonNotNull
    open var messageDeleteType: ZIMMessageDeleteType,
    @JsonNotNull
    open var messageList: UTSArray<ZIMMessage>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageDeletedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1803, 13)
    }
}
open class ZIMEventOfMessageSentStatusChangedResult (
    @JsonNotNull
    open var infos: UTSArray<ZIMMessageSentStatusChangeInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfMessageSentStatusChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1810, 13)
    }
}
open class ZIMEventOfRoomStateChangedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var state: ZIMRoomState,
    @JsonNotNull
    open var event: ZIMRoomEvent,
    @JsonNotNull
    open var extendedData: UTSJSONObject,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfRoomStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1813, 13)
    }
}
open class ZIMEventOfRoomMemberChangedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var memberList: UTSArray<ZIMUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfRoomMemberChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1819, 13)
    }
}
open class ZIMEventOfRoomAttributesUpdatedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var infos: UTSArray<ZIMRoomAttributesUpdateInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfRoomAttributesUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1823, 13)
    }
}
open class ZIMEventOfRoomMembersAttributesUpdatedResult (
    @JsonNotNull
    open var roomID: String,
    @JsonNotNull
    open var infos: UTSArray<ZIMRoomMemberAttributesUpdateInfo>,
    @JsonNotNull
    open var operatedInfo: ZIMRoomOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfRoomMembersAttributesUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1827, 13)
    }
}
open class ZIMEventOfGroupStateChangedResult (
    @JsonNotNull
    open var state: ZIMGroupState,
    @JsonNotNull
    open var event: ZIMGroupEvent,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
    @JsonNotNull
    open var groupInfo: ZIMGroupFullInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1832, 13)
    }
}
open class ZIMEventOfGroupNameUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupName: String,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupNameUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1838, 13)
    }
}
open class ZIMEventOfGroupNoticeUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupNotice: String,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupNoticeUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1843, 13)
    }
}
open class ZIMEventOfGroupAliasUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupAlias: String,
    @JsonNotNull
    open var operatedUserID: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupAliasUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1848, 13)
    }
}
open class ZIMEventOfGroupAvatarUrlUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var groupAvatarUrl: String,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupAvatarUrlUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1853, 13)
    }
}
open class ZIMEventOfGroupAttributesUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var infoList: UTSArray<ZIMGroupAttributesUpdateInfo>,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupAttributesUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1858, 13)
    }
}
open class ZIMEventOfGroupMutedInfoUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var mutedInfo: ZIMGroupMuteInfo,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupMutedInfoUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1863, 13)
    }
}
open class ZIMEventOfGroupVerifyInfoUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var verifyInfo: ZIMGroupVerifyInfo,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupVerifyInfoUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1868, 13)
    }
}
open class ZIMEventOfGroupApplicationListChangedResult (
    @JsonNotNull
    open var action: ZIMGroupApplicationListChangeAction,
    @JsonNotNull
    open var applicationList: UTSArray<ZIMGroupApplicationInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupApplicationListChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1873, 13)
    }
}
open class ZIMEventOfGroupApplicationUpdatedResult (
    @JsonNotNull
    open var applicationList: UTSArray<ZIMGroupApplicationInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupApplicationUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1877, 13)
    }
}
open class ZIMEventOfGroupMemberStateChangedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var state: ZIMGroupMemberState,
    @JsonNotNull
    open var event: ZIMGroupMemberEvent,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupMemberStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1880, 13)
    }
}
open class ZIMEventOfGroupMemberInfoUpdatedResult (
    @JsonNotNull
    open var groupID: String,
    @JsonNotNull
    open var userList: UTSArray<ZIMGroupMemberInfo>,
    @JsonNotNull
    open var operatedInfo: ZIMGroupOperatedInfo,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfGroupMemberInfoUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1887, 13)
    }
}
open class ZIMEventOfCallInvitationCreatedResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var caller: String,
    @JsonNotNull
    open var extendedData: String,
    @JsonNotNull
    open var timeout: Number,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var callUserList: UTSArray<ZIMCallUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallInvitationCreatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1892, 13)
    }
}
open class ZIMEventOfCallInvitationReceivedResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var caller: String,
    @JsonNotNull
    open var inviter: String,
    @JsonNotNull
    open var extendedData: String,
    @JsonNotNull
    open var timeout: Number,
    @JsonNotNull
    open var createTime: Number,
    @JsonNotNull
    open var callUserList: UTSArray<ZIMCallUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallInvitationReceivedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1901, 13)
    }
}
open class ZIMEventOfCallInvitationCancelledResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var inviter: String,
    @JsonNotNull
    open var extendedData: String,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallInvitationCancelledResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1911, 13)
    }
}
open class ZIMEventOfCallInvitationTimeoutResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallInvitationTimeoutResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1917, 13)
    }
}
open class ZIMEventOfCallInvitationEndedResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var mode: ZIMCallInvitationMode,
    @JsonNotNull
    open var caller: String,
    @JsonNotNull
    open var operatedUserID: String,
    @JsonNotNull
    open var extendedData: String,
    @JsonNotNull
    open var endTime: Number,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallInvitationEndedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1921, 13)
    }
}
open class ZIMEventOfCallUserStateChangedResult (
    @JsonNotNull
    open var callID: String,
    @JsonNotNull
    open var callUserList: UTSArray<ZIMCallUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfCallUserStateChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1929, 13)
    }
}
open class ZIMEventOfBlacklistChangedResult (
    @JsonNotNull
    open var action: ZIMBlacklistChangeAction,
    @JsonNotNull
    open var userList: UTSArray<ZIMUserInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfBlacklistChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1933, 13)
    }
}
open class ZIMEventOfFriendListChangedResult (
    @JsonNotNull
    open var action: ZIMFriendListChangeAction,
    @JsonNotNull
    open var friendList: UTSArray<ZIMFriendInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfFriendListChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1937, 13)
    }
}
open class ZIMEventOfFriendInfoUpdatedResult (
    @JsonNotNull
    open var friendList: UTSArray<ZIMFriendInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfFriendInfoUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1941, 13)
    }
}
open class ZIMEventOfFriendApplicationListChangedResult (
    @JsonNotNull
    open var action: ZIMFriendApplicationListChangeAction,
    @JsonNotNull
    open var applicationList: UTSArray<ZIMFriendApplicationInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfFriendApplicationListChangedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1944, 13)
    }
}
open class ZIMEventOfFriendApplicationUpdatedResult (
    @JsonNotNull
    open var applicationList: UTSArray<ZIMFriendApplicationInfo>,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventOfFriendApplicationUpdatedResult", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1948, 13)
    }
}
open class ZIMEventHandler (
    open var onError: ((error: ZIMError) -> Unit)? = null,
    open var onConnectionStateChanged: ((data: ZIMEventOfConnectionStateChangedResult) -> Unit)? = null,
    open var onTokenWillExpire: ((data: ZIMEventOfTokenWillExpireResult) -> Unit)? = null,
    open var onUserInfoUpdated: ((data: ZIMEventOfUserInfoUpdatedResult) -> Unit)? = null,
    open var onUserStatusUpdated: ((data: ZIMEventOfUserStatusUpdatedResult) -> Unit)? = null,
    open var onUserRuleUpdated: ((data: ZIMEventOfUserRuleUpdatedResult) -> Unit)? = null,
    open var onConversationsAllDeleted: ((data: ZIMEventOfConversationsAllDeletedResult) -> Unit)? = null,
    open var onConversationChanged: ((data: ZIMEventOfConversationChangedResult) -> Unit)? = null,
    open var onConversationSyncStateChanged: ((data: ZIMEventOfConversationSyncStateChangedResult) -> Unit)? = null,
    open var onConversationTotalUnreadMessageCountUpdated: ((data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult) -> Unit)? = null,
    open var onConversationMessageReceiptChanged: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)? = null,
    open var onMessageRevokeReceived: ((data: ZIMEventOfMessageRevokeReceivedResult) -> Unit)? = null,
    open var onMessageReceiptChanged: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)? = null,
    open var onMessageReactionsChanged: ((data: ZIMEventOfMessageReactionsChangedResult) -> Unit)? = null,
    open var onMessageRepliedCountChanged: ((data: ZIMEventOfMessageRepliedCountChangedResult) -> Unit)? = null,
    open var onMessageRepliedInfoChanged: ((data: ZIMEventOfMessageRepliedInfoChangedResult) -> Unit)? = null,
    open var onMessagePinStatusChanged: ((data: ZIMEventOfMessagePinStatusChangedResult) -> Unit)? = null,
    open var onMessageDeleted: ((data: ZIMEventOfMessageDeletedResult) -> Unit)? = null,
    open var onMessageEdited: ((data: ZIMEventOfMessageEditedResult) -> Unit)? = null,
    open var onMessageSentStatusChanged: ((data: ZIMEventOfMessageSentStatusChangedResult) -> Unit)? = null,
    open var onBroadcastMessageReceived: ((data: ZIMEventOfBroadcastMessageReceivedResult) -> Unit)? = null,
    open var onPeerMessageReceived: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)? = null,
    open var onGroupMessageReceived: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)? = null,
    open var onRoomMessageReceived: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)? = null,
    open var onRoomStateChanged: ((data: ZIMEventOfRoomStateChangedResult) -> Unit)? = null,
    open var onRoomMemberJoined: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)? = null,
    open var onRoomMemberLeft: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)? = null,
    open var onRoomAttributesUpdated: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)? = null,
    open var onRoomAttributesBatchUpdated: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)? = null,
    open var onRoomMemberAttributesUpdated: ((data: ZIMEventOfRoomMembersAttributesUpdatedResult) -> Unit)? = null,
    open var onGroupStateChanged: ((data: ZIMEventOfGroupStateChangedResult) -> Unit)? = null,
    open var onGroupNameUpdated: ((data: ZIMEventOfGroupNameUpdatedResult) -> Unit)? = null,
    open var onGroupAvatarUrlUpdated: ((data: ZIMEventOfGroupAvatarUrlUpdatedResult) -> Unit)? = null,
    open var onGroupNoticeUpdated: ((data: ZIMEventOfGroupNoticeUpdatedResult) -> Unit)? = null,
    open var onGroupAliasUpdated: ((data: ZIMEventOfGroupAliasUpdatedResult) -> Unit)? = null,
    open var onGroupAttributesUpdated: ((data: ZIMEventOfGroupAttributesUpdatedResult) -> Unit)? = null,
    open var onGroupMutedInfoUpdated: ((data: ZIMEventOfGroupMutedInfoUpdatedResult) -> Unit)? = null,
    open var onGroupVerifyInfoUpdated: ((data: ZIMEventOfGroupVerifyInfoUpdatedResult) -> Unit)? = null,
    open var onGroupApplicationListChanged: ((data: ZIMEventOfGroupApplicationListChangedResult) -> Unit)? = null,
    open var onGroupApplicationUpdated: ((data: ZIMEventOfGroupApplicationUpdatedResult) -> Unit)? = null,
    open var onGroupMemberStateChanged: ((data: ZIMEventOfGroupMemberStateChangedResult) -> Unit)? = null,
    open var onGroupMemberInfoUpdated: ((data: ZIMEventOfGroupMemberInfoUpdatedResult) -> Unit)? = null,
    open var onCallInvitationCreated: ((data: ZIMEventOfCallInvitationCreatedResult) -> Unit)? = null,
    open var onCallInvitationReceived: ((data: ZIMEventOfCallInvitationReceivedResult) -> Unit)? = null,
    open var onCallInvitationCancelled: ((data: ZIMEventOfCallInvitationCancelledResult) -> Unit)? = null,
    open var onCallInvitationTimeout: ((data: ZIMEventOfCallInvitationTimeoutResult) -> Unit)? = null,
    open var onCallInvitationEnded: ((data: ZIMEventOfCallInvitationEndedResult) -> Unit)? = null,
    open var onCallUserStateChanged: ((data: ZIMEventOfCallUserStateChangedResult) -> Unit)? = null,
    open var onBlacklistChanged: ((data: ZIMEventOfBlacklistChangedResult) -> Unit)? = null,
    open var onFriendListChanged: ((data: ZIMEventOfFriendListChangedResult) -> Unit)? = null,
    open var onFriendInfoUpdated: ((data: ZIMEventOfFriendInfoUpdatedResult) -> Unit)? = null,
    open var onFriendApplicationListChanged: ((data: ZIMEventOfFriendApplicationListChangedResult) -> Unit)? = null,
    open var onFriendApplicationUpdated: ((data: ZIMEventOfFriendApplicationUpdatedResult) -> Unit)? = null,
) : UTSObject(), IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventHandler", "uni_modules/zego-zim-uts/utssdk/interface.uts", 1951, 13)
    }
}
interface IZIM {
    fun destroy()
    fun uploadLog(): UTSPromise<Unit>
    fun queryLocalFileCache(config: ZIMFileCacheQueryConfig): UTSPromise<ZIMFileCacheQueriedResult>
    fun clearLocalFileCache(config: ZIMFileCacheClearConfig): UTSPromise<Unit>
    fun login(userID: String, config: ZIMLoginConfig): UTSPromise<Unit>
    fun logout()
    fun renewToken(token: String): UTSPromise<ZIMTokenRenewedResult>
    fun updateUserName(userName: String): UTSPromise<ZIMUserNameUpdatedResult>
    fun updateUserAvatarUrl(userAvatarUrl: String): UTSPromise<ZIMUserAvatarUrlUpdatedResult>
    fun updateUserExtendedData(extendedData: String): UTSPromise<ZIMUserExtendedDataUpdatedResult>
    fun updateUserCustomStatus(customStatus: String): UTSPromise<ZIMUserCustomStatusUpdatedResult>
    fun updateUserOfflinePushRule(offlinePushRule: ZIMUserOfflinePushRule): UTSPromise<ZIMUserOfflinePushRuleUpdatedResult>
    fun querySelfUserInfo(): UTSPromise<ZIMSelfUserInfoQueriedResult>
    fun queryUsersInfo(userIDs: UTSArray<String>, config: ZIMUsersInfoQueryConfig): UTSPromise<ZIMUsersInfoQueriedResult>
    fun subscribeUsersStatus(userIDs: UTSArray<String>, config: ZIMUserStatusSubscribeConfig): UTSPromise<ZIMUsersStatusSubscribedResult>
    fun unsubscribeUsersStatus(userIDs: UTSArray<String>): UTSPromise<ZIMUsersStatusUnsubscribedResult>
    fun queryUsersStatus(userIDs: UTSArray<String>): UTSPromise<ZIMUsersStatusQueriedResult>
    fun querySubscribedUserStatusList(config: ZIMSubscribedUserStatusQueryConfig): UTSPromise<ZIMSubscribedUserStatusListQueriedResult>
    fun queryConversation(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationQueriedResult>
    fun queryConversationList(config: ZIMConversationQueryConfig, option: ZIMConversationFilterOption?): UTSPromise<ZIMConversationListQueriedResult>
    fun queryConversationPinnedList(config: ZIMConversationQueryConfig): UTSPromise<ZIMConversationPinnedListQueriedResult>
    fun queryConversationTotalUnreadMessageCount(config: ZIMConversationTotalUnreadMessageCountQueryConfig): UTSPromise<ZIMConversationTotalUnreadMessageCountQueriedResult>
    fun deleteConversation(conversationID: String, conversationType: ZIMConversationType, config: ZIMConversationDeleteConfig): UTSPromise<ZIMConversationDeletedResult>
    fun deleteAllConversations(config: ZIMConversationDeleteConfig): UTSPromise<Unit>
    fun deleteAllConversationMessages(config: ZIMMessageDeleteConfig): UTSPromise<Unit>
    fun clearConversationUnreadMessageCount(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationUnreadMessageCountClearedResult>
    fun clearConversationTotalUnreadMessageCount(): UTSPromise<Unit>
    fun updateConversationPinnedState(isPinned: Boolean, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationPinnedStateUpdatedResult>
    fun setConversationDraft(draft: String, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationDraftSetResult>
    fun setConversationMark(markType: Number, enable: Boolean, conversationInfos: UTSArray<ZIMConversationBaseInfo>): UTSPromise<ZIMConversationMarkSetResult>
    fun setConversationNotificationStatus(status: ZIMConversationNotificationStatus, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationNotificationStatusSetResult>
    fun sendMessage(message: ZIMMessage, toConversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSendConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageSentResult>
    fun replyMessage(message: ZIMMessage, toOriginalMessage: ZIMMessage, config: ZIMMessageSendConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageSentResult>
    fun editMessage(message: ZIMMessage, config: ZIMMessageEditConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageEditedResult>
    fun cancelSendingMessage(message: ZIMMessage, config: ZIMSendingMessageCancelConfig): UTSPromise<Unit>
    fun downloadMediaFile(message: ZIMMessage, fileType: ZIMMediaFileType, config: ZIMMediaDownloadConfig, progress: ZIMMediaDownloadingProgress): UTSPromise<ZIMMediaDownloadedResult>
    fun importLocalMessages(folderPath: String, config: ZIMMessageImportConfig, progress: ZIMMessageImportingProgress): UTSPromise<Unit>
    fun exportLocalMessages(folderPath: String, config: ZIMMessageExportConfig, progress: ZIMMessageExportingProgress): UTSPromise<Unit>
    fun deleteMessages(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfig): UTSPromise<ZIMMessageDeletedResult>
    fun deleteAllMessage(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfig): UTSPromise<ZIMMessageDeletedResult>
    fun queryHistoryMessage(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageQueryConfig): UTSPromise<ZIMMessageQueriedResult>
    fun queryMessages(messageSeqs: UTSArray<Number>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageQueriedResult>
    fun insertMessageToLocalDB(message: ZIMMessage, conversationID: String, conversationType: ZIMConversationType, senderUserID: String): UTSPromise<ZIMMessageInsertedResult>
    fun updateMessageLocalExtendedData(localExtendedData: String, message: ZIMMessage): UTSPromise<ZIMMessageLocalExtendedDataUpdatedResult>
    fun revokeMessage(message: ZIMMessage, config: ZIMMessageRevokeConfig): UTSPromise<ZIMMessageRevokedResult>
    fun queryCombineMessageDetail(message: ZIMMessage): UTSPromise<ZIMCombineMessageDetailQueriedResult>
    fun pinMessage(message: ZIMMessage, isPinned: Boolean): UTSPromise<Unit>
    fun queryPinnedMessageList(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMPinnedMessageListQueriedResult>
    fun sendConversationMessageReceiptRead(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationMessageReceiptReadSentResult>
    fun sendMessageReceiptsRead(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageReceiptsReadSentResult>
    fun queryMessageReceiptsInfo(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageReceiptsInfoQueriedResult>
    fun queryGroupMessageReceiptReadMemberList(message: ZIMMessage, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfig): UTSPromise<ZIMGroupMessageReceiptMemberListQueriedResult>
    fun queryGroupMessageReceiptUnreadMemberList(message: ZIMMessage, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfig): UTSPromise<ZIMGroupMessageReceiptMemberListQueriedResult>
    fun addMessageReaction(reactionType: String, message: ZIMMessage): UTSPromise<ZIMMessageReactionAddedResult>
    fun deleteMessageReaction(reactionType: String, message: ZIMMessage): UTSPromise<ZIMMessageReactionDeletedResult>
    fun queryMessageReactionUserList(message: ZIMMessage, config: ZIMMessageReactionUserQueryConfig): UTSPromise<ZIMMessageReactionUserListQueriedResult>
    fun queryMessageRepliedList(message: ZIMMessage, config: ZIMMessageRepliedListQueryConfig): UTSPromise<ZIMMessageRepliedListQueriedResult>
    fun createRoom(roomInfo: ZIMRoomInfo, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomCreatedResult>
    fun enterRoom(roomInfo: ZIMRoomInfo, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomEnteredResult>
    fun switchRoom(fromRoomID: String, toRoomInfo: ZIMRoomInfo, isCreateWhenRoomNotExisted: Boolean, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomSwitchedResult>
    fun joinRoom(roomID: String): UTSPromise<ZIMRoomJoinedResult>
    fun leaveRoom(roomID: String): UTSPromise<ZIMRoomLeftResult>
    fun leaveAllRoom(): UTSPromise<ZIMRoomAllLeftResult>
    fun queryRoomMembers(userIDs: UTSArray<String>, roomID: String): UTSPromise<ZIMRoomMembersQueriedResult>
    fun queryRoomMemberList(roomID: String, config: ZIMRoomMemberQueryConfig): UTSPromise<ZIMRoomMemberQueriedResult>
    fun queryRoomOnlineMemberCount(roomID: String): UTSPromise<ZIMRoomOnlineMemberCountQueriedResult>
    fun setRoomAttributes(roomAttributes: UTSJSONObject, roomID: String, config: ZIMRoomAttributesSetConfig): UTSPromise<ZIMRoomAttributesOperatedResult>
    fun deleteRoomAttributes(keys: UTSArray<String>, roomID: String, config: ZIMRoomAttributesDeleteConfig): UTSPromise<ZIMRoomAttributesOperatedResult>
    fun beginRoomAttributesBatchOperation(roomID: String, config: ZIMRoomAttributesBatchOperationConfig)
    fun endRoomAttributesBatchOperation(roomID: String): UTSPromise<ZIMRoomAttributesBatchOperatedResult>
    fun queryRoomAllAttributes(roomID: String): UTSPromise<ZIMRoomAttributesQueriedResult>
    fun setRoomMembersAttributes(attributes: UTSJSONObject, userIDs: UTSArray<String>, roomID: String, config: ZIMRoomMemberAttributesSetConfig): UTSPromise<ZIMRoomMembersAttributesOperatedResult>
    fun queryRoomMembersAttributes(userIDs: UTSArray<String>, roomID: String): UTSPromise<ZIMRoomMembersAttributesQueriedResult>
    fun queryRoomMemberAttributesList(roomID: String, config: ZIMRoomMemberAttributesQueryConfig): UTSPromise<ZIMRoomMemberAttributesListQueriedResult>
    fun createGroup(groupInfo: ZIMGroupInfo, userIDs: UTSArray<String>, config: ZIMGroupAdvancedConfig?): UTSPromise<ZIMGroupCreatedResult>
    fun joinGroup(groupID: String): UTSPromise<ZIMGroupJoinedResult>
    fun leaveGroup(groupID: String): UTSPromise<ZIMGroupLeftResult>
    fun dismissGroup(groupID: String): UTSPromise<ZIMGroupDismissedResult>
    fun queryGroupInfo(groupID: String): UTSPromise<ZIMGroupInfoQueriedResult>
    fun queryGroupList(): UTSPromise<ZIMGroupListQueriedResult>
    fun updateGroupName(groupName: String, groupID: String): UTSPromise<ZIMGroupNameUpdatedResult>
    fun updateGroupAvatarUrl(groupAvatarUrl: String, groupID: String): UTSPromise<ZIMGroupAvatarUrlUpdatedResult>
    fun updateGroupNotice(groupNotice: String, groupID: String): UTSPromise<ZIMGroupNoticeUpdatedResult>
    fun updateGroupAlias(groupAlias: String, groupID: String): UTSPromise<ZIMGroupAliasUpdatedResult>
    fun muteGroup(isMute: Boolean, groupID: String, config: ZIMGroupMuteConfig): UTSPromise<ZIMGroupMutedResult>
    fun setGroupAttributes(groupAttributes: UTSJSONObject, groupID: String): UTSPromise<ZIMGroupAttributesOperatedResult>
    fun deleteGroupAttributes(keys: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupAttributesOperatedResult>
    fun queryGroupAttributes(keys: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupAttributesQueriedResult>
    fun queryGroupAllAttributes(groupID: String): UTSPromise<ZIMGroupAttributesQueriedResult>
    fun setGroupMemberRole(role: Number, forUserID: String, groupID: String): UTSPromise<ZIMGroupMemberRoleUpdatedResult>
    fun setGroupMemberNickname(nickname: String, forUserID: String, groupID: String): UTSPromise<ZIMGroupMemberNicknameUpdatedResult>
    fun transferGroupOwner(toUserID: String, groupID: String): UTSPromise<ZIMGroupOwnerTransferredResult>
    fun inviteUsersIntoGroup(userIDs: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupUsersInvitedResult>
    fun kickGroupMembers(userIDs: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupMemberKickedResult>
    fun queryGroupMemberCount(groupID: String): UTSPromise<ZIMGroupMemberCountQueriedResult>
    fun queryGroupMemberInfo(userID: String, groupID: String): UTSPromise<ZIMGroupMemberInfoQueriedResult>
    fun queryGroupMemberList(groupID: String, config: ZIMGroupMemberQueryConfig): UTSPromise<ZIMGroupMemberListQueriedResult>
    fun muteGroupMembers(isMute: Boolean, userIDs: UTSArray<String>, groupID: String, config: ZIMGroupMemberMuteConfig): UTSPromise<ZIMGroupMembersMutedResult>
    fun queryGroupMemberMutedList(groupID: String, config: ZIMGroupMemberQueryConfig): UTSPromise<ZIMGroupMemberMutedListQueriedResult>
    fun updateGroupJoinMode(mode: ZIMGroupJoinMode, groupID: String): UTSPromise<ZIMGroupJoinModeUpdatedResult>
    fun updateGroupInviteMode(mode: ZIMGroupInviteMode, groupID: String): UTSPromise<ZIMGroupInviteModeUpdatedResult>
    fun updateGroupBeInviteMode(mode: ZIMGroupBeInviteMode, groupID: String): UTSPromise<ZIMGroupBeInviteModeUpdatedResult>
    fun sendGroupJoinApplication(groupID: String, config: ZIMGroupJoinApplicationSendConfig): UTSPromise<ZIMGroupJoinApplicationSentResult>
    fun acceptGroupJoinApplication(userID: String, groupID: String, config: ZIMGroupJoinApplicationAcceptConfig): UTSPromise<ZIMGroupJoinApplicationAcceptedResult>
    fun rejectGroupJoinApplication(userID: String, groupID: String, config: ZIMGroupJoinApplicationRejectConfig): UTSPromise<ZIMGroupJoinApplicationRejectedResult>
    fun sendGroupInviteApplications(userIDs: UTSArray<String>, groupID: String, config: ZIMGroupInviteApplicationSendConfig): UTSPromise<ZIMGroupInviteApplicationsSentResult>
    fun acceptGroupInviteApplication(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationAcceptConfig): UTSPromise<ZIMGroupInviteApplicationAcceptedResult>
    fun rejectGroupInviteApplication(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationRejectConfig): UTSPromise<ZIMGroupInviteApplicationRejectedResult>
    fun queryGroupApplicationList(config: ZIMGroupApplicationListQueryConfig): UTSPromise<ZIMGroupApplicationListQueriedResult>
    fun callInvite(invitees: UTSArray<String>, config: ZIMCallInviteConfig): UTSPromise<ZIMCallInvitationSentResult>
    fun callCancel(invitees: UTSArray<String>, callID: String, config: ZIMCallCancelConfig): UTSPromise<ZIMCallCancelSentResult>
    fun callAccept(callID: String, config: ZIMCallAcceptConfig): UTSPromise<ZIMCallAcceptanceSentResult>
    fun callReject(callID: String, config: ZIMCallRejectConfig): UTSPromise<ZIMCallRejectionSentResult>
    fun callingInvite(invitees: UTSArray<String>, callID: String, config: ZIMCallingInviteConfig): UTSPromise<ZIMCallingInvitationSentResult>
    fun callJoin(callID: String, config: ZIMCallJoinConfig): UTSPromise<ZIMCallJoinSentResult>
    fun callQuit(callID: String, config: ZIMCallQuitConfig): UTSPromise<ZIMCallQuitSentResult>
    fun callEnd(callID: String, config: ZIMCallEndConfig): UTSPromise<ZIMCallEndSentResult>
    fun queryCallInvitationList(config: ZIMCallInvitationQueryConfig): UTSPromise<ZIMCallInvitationListQueriedResult>
    fun searchLocalConversations(config: ZIMConversationSearchConfig): UTSPromise<ZIMConversationsSearchedResult>
    fun searchLocalMessages(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSearchConfig): UTSPromise<ZIMMessagesSearchedResult>
    fun searchGlobalLocalMessages(config: ZIMMessageSearchConfig): UTSPromise<ZIMMessagesGlobalSearchedResult>
    fun searchLocalGroups(config: ZIMGroupSearchConfig): UTSPromise<ZIMGroupsSearchedResult>
    fun searchLocalGroupMembers(groupID: String, config: ZIMGroupMemberSearchConfig): UTSPromise<ZIMGroupMembersSearchedResult>
    fun searchLocalFriends(config: ZIMFriendSearchConfig): UTSPromise<ZIMFriendsSearchedResult>
    fun addFriend(userID: String, config: ZIMFriendAddConfig): UTSPromise<ZIMFriendAddedResult>
    fun deleteFriends(userIDs: UTSArray<String>, config: ZIMFriendDeleteConfig): UTSPromise<ZIMFriendsDeletedResult>
    fun checkFriendsRelation(userIDs: UTSArray<String>, config: ZIMFriendRelationCheckConfig): UTSPromise<ZIMFriendsRelationCheckedResult>
    fun updateFriendAlias(friendAlias: String, userID: String): UTSPromise<ZIMFriendAliasUpdatedResult>
    fun updateFriendAttributes(friendAttributes: UTSJSONObject, userID: String): UTSPromise<ZIMFriendAttributesUpdatedResult>
    fun queryFriendsInfo(userIDs: UTSArray<String>): UTSPromise<ZIMFriendsInfoQueriedResult>
    fun queryFriendList(config: ZIMFriendListQueryConfig): UTSPromise<ZIMFriendListQueriedResult>
    fun sendFriendApplication(userID: String, config: ZIMFriendApplicationSendConfig): UTSPromise<ZIMFriendApplicationSentResult>
    fun acceptFriendApplication(userID: String, config: ZIMFriendApplicationAcceptConfig): UTSPromise<ZIMFriendApplicationAcceptedResult>
    fun rejectFriendApplication(userID: String, config: ZIMFriendApplicationRejectConfig): UTSPromise<ZIMFriendApplicationRejectedResult>
    fun queryFriendApplicationList(config: ZIMFriendApplicationListQueryConfig): UTSPromise<ZIMFriendApplicationListQueriedResult>
    fun addUsersToBlacklist(userIDs: UTSArray<String>): UTSPromise<ZIMBlacklistUsersAddedResult>
    fun removeUsersFromBlacklist(userIDs: UTSArray<String>): UTSPromise<ZIMBlacklistUsersRemovedResult>
    fun checkUserIsInBlacklist(userID: String): UTSPromise<ZIMBlacklistCheckedResult>
    fun queryBlacklist(config: ZIMBlacklistQueryConfig): UTSPromise<ZIMBlacklistQueriedResult>
    fun onError(callback: ((error: ZIMError) -> Unit)?)
    fun onConnectionStateChanged(callback: ((data: ZIMEventOfConnectionStateChangedResult) -> Unit)?)
    fun onTokenWillExpire(callback: ((data: ZIMEventOfTokenWillExpireResult) -> Unit)?)
    fun onUserInfoUpdated(callback: ((data: ZIMEventOfUserInfoUpdatedResult) -> Unit)?)
    fun onUserStatusUpdated(callback: ((data: ZIMEventOfUserStatusUpdatedResult) -> Unit)?)
    fun onUserRuleUpdated(callback: ((data: ZIMEventOfUserRuleUpdatedResult) -> Unit)?)
    fun onConversationsAllDeleted(callback: ((data: ZIMEventOfConversationsAllDeletedResult) -> Unit)?)
    fun onConversationChanged(callback: ((data: ZIMEventOfConversationChangedResult) -> Unit)?)
    fun onConversationSyncStateChanged(callback: ((data: ZIMEventOfConversationSyncStateChangedResult) -> Unit)?)
    fun onConversationTotalUnreadMessageCountUpdated(callback: ((data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult) -> Unit)?)
    fun onConversationMessageReceiptChanged(callback: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)?)
    fun onMessageRevokeReceived(callback: ((data: ZIMEventOfMessageRevokeReceivedResult) -> Unit)?)
    fun onMessageReceiptChanged(callback: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)?)
    fun onMessageReactionsChanged(callback: ((data: ZIMEventOfMessageReactionsChangedResult) -> Unit)?)
    fun onMessageRepliedCountChanged(callback: ((data: ZIMEventOfMessageRepliedCountChangedResult) -> Unit)?)
    fun onMessageRepliedInfoChanged(callback: ((data: ZIMEventOfMessageRepliedInfoChangedResult) -> Unit)?)
    fun onMessagePinStatusChanged(callback: ((data: ZIMEventOfMessagePinStatusChangedResult) -> Unit)?)
    fun onMessageDeleted(callback: ((data: ZIMEventOfMessageDeletedResult) -> Unit)?)
    fun onMessageEdited(callback: ((data: ZIMEventOfMessageEditedResult) -> Unit)?)
    fun onMessageSentStatusChanged(callback: ((data: ZIMEventOfMessageSentStatusChangedResult) -> Unit)?)
    fun onBroadcastMessageReceived(callback: ((data: ZIMEventOfBroadcastMessageReceivedResult) -> Unit)?)
    fun onPeerMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?)
    fun onGroupMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?)
    fun onRoomMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?)
    fun onRoomStateChanged(callback: ((data: ZIMEventOfRoomStateChangedResult) -> Unit)?)
    fun onRoomMemberJoined(callback: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)?)
    fun onRoomMemberLeft(callback: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)?)
    fun onRoomAttributesUpdated(callback: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)?)
    fun onRoomAttributesBatchUpdated(callback: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)?)
    fun onRoomMemberAttributesUpdated(callback: ((data: ZIMEventOfRoomMembersAttributesUpdatedResult) -> Unit)?)
    fun onGroupStateChanged(callback: ((data: ZIMEventOfGroupStateChangedResult) -> Unit)?)
    fun onGroupNameUpdated(callback: ((data: ZIMEventOfGroupNameUpdatedResult) -> Unit)?)
    fun onGroupAvatarUrlUpdated(callback: ((data: ZIMEventOfGroupAvatarUrlUpdatedResult) -> Unit)?)
    fun onGroupNoticeUpdated(callback: ((data: ZIMEventOfGroupNoticeUpdatedResult) -> Unit)?)
    fun onGroupAliasUpdated(callback: ((data: ZIMEventOfGroupAliasUpdatedResult) -> Unit)?)
    fun onGroupAttributesUpdated(callback: ((data: ZIMEventOfGroupAttributesUpdatedResult) -> Unit)?)
    fun onGroupMutedInfoUpdated(callback: ((data: ZIMEventOfGroupMutedInfoUpdatedResult) -> Unit)?)
    fun onGroupVerifyInfoUpdated(callback: ((data: ZIMEventOfGroupVerifyInfoUpdatedResult) -> Unit)?)
    fun onGroupApplicationListChanged(callback: ((data: ZIMEventOfGroupApplicationListChangedResult) -> Unit)?)
    fun onGroupApplicationUpdated(callback: ((data: ZIMEventOfGroupApplicationUpdatedResult) -> Unit)?)
    fun onGroupMemberStateChanged(callback: ((data: ZIMEventOfGroupMemberStateChangedResult) -> Unit)?)
    fun onGroupMemberInfoUpdated(callback: ((data: ZIMEventOfGroupMemberInfoUpdatedResult) -> Unit)?)
    fun onCallInvitationCreated(callback: ((data: ZIMEventOfCallInvitationCreatedResult) -> Unit)?)
    fun onCallInvitationReceived(callback: ((data: ZIMEventOfCallInvitationReceivedResult) -> Unit)?)
    fun onCallInvitationCancelled(callback: ((data: ZIMEventOfCallInvitationCancelledResult) -> Unit)?)
    fun onCallInvitationTimeout(callback: ((data: ZIMEventOfCallInvitationTimeoutResult) -> Unit)?)
    fun onCallInvitationEnded(callback: ((data: ZIMEventOfCallInvitationEndedResult) -> Unit)?)
    fun onCallUserStateChanged(callback: ((data: ZIMEventOfCallUserStateChangedResult) -> Unit)?)
    fun onBlacklistChanged(callback: ((data: ZIMEventOfBlacklistChangedResult) -> Unit)?)
    fun onFriendListChanged(callback: ((data: ZIMEventOfFriendListChangedResult) -> Unit)?)
    fun onFriendInfoUpdated(callback: ((data: ZIMEventOfFriendInfoUpdatedResult) -> Unit)?)
    fun onFriendApplicationListChanged(callback: ((data: ZIMEventOfFriendApplicationListChangedResult) -> Unit)?)
    fun onFriendApplicationUpdated(callback: ((data: ZIMEventOfFriendApplicationUpdatedResult) -> Unit)?)
}
val unCombineMessageTypes: UTSArray<Number> = _uA(
    2,
    20,
    31,
    32,
    100
)
val multipleMessageTypes: UTSArray<Number> = _uA(
    1,
    200,
    11,
    12,
    13,
    14
)
val oMap = fun(json: UTSJSONObject): HashMap<String, String> {
    val map: HashMap<String, String> = HashMap<String, String>()
    for(key in resolveUTSKeyIterator(json)){
        map.put(key, json[key] as String)
    }
    return map
}
val mMap = fun(map: HashMap<String, String>): UTSJSONObject {
    val json: UTSJSONObject = _uO("__\$originalPosition" to UTSSourceMapPosition("json", "uni_modules/zego-zim-uts/utssdk/app-android/utils.uts", 103, 11))
    for(key in resolveUTSKeyIterator(map.keys)){
        json[key] = map.get(key)
    }
    return json
}
val oStringArray = fun(infos: UTSArray<String>): ArrayList<String> {
    val _infos: ArrayList<String> = ArrayList<String>()
    run {
        var i: Number = 0
        while(i < infos.length){
            _infos.add(infos[i])
            i++
        }
    }
    return _infos
}
val mStringArray = fun(infos: ArrayList<Long>): UTSArray<String> {
    val list: UTSArray<String> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(infos.get(i as Int).toString())
            i++
        }
    }
    return list
}
val oZIMPushConfig = fun(info: ZIMPushConfig): NZIMPushConfig {
    val obj: NZIMPushConfig = NZIMPushConfig()
    obj.title = info.title ?: ""
    obj.content = info.content ?: ""
    obj.payload = info.payload ?: ""
    obj.resourcesID = info.resourcesID ?: ""
    obj.badgeIncrement = (info.badgeIncrement ?: 0) as Int
    obj.enableBadge = info.enableBadge ?: false
    if (info.voIPConfig != null) {
        obj.voIPConfig = NZIMVoIPConfig()
        obj.voIPConfig.iOSVoIPHandleType = NZIMCXHandleType.getZIMCXHandleType(info.voIPConfig!!.iOSVoIPHandleType.toInt())
        obj.voIPConfig.iOSVoIPHandleValue = info.voIPConfig!!.iOSVoIPHandleValue ?: ""
        obj.voIPConfig.iOSVoIPHasVideo = info.voIPConfig!!.iOSVoIPHasVideo ?: false
    }
    if (info.privateMessageTemplate != null) {
        obj.privateMessageTemplate = NZIMOfflinePushPrivateMessageTemplate()
        obj.privateMessageTemplate.templateID = info.privateMessageTemplate!!.templateID ?: ""
        obj.privateMessageTemplate.titleParameters = info.privateMessageTemplate!!.titleParameters ?: ""
        obj.privateMessageTemplate.contentParameters = info.privateMessageTemplate!!.contentParameters ?: ""
    }
    return obj
}
val mZIMPlatformTypeList = fun(infos: ArrayList<NZIMPlatformType>): UTSArray<ZIMPlatformType> {
    val list: UTSArray<ZIMPlatformType> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(infos.get(i as Int).value())
            i++
        }
    }
    return list
}
val oZIMConversationTypeList = fun(infos: UTSArray<ZIMConversationType>): ArrayList<NZIMConversationType> {
    val _infos: ArrayList<NZIMConversationType> = ArrayList<NZIMConversationType>()
    run {
        var i: Number = 0
        while(i < infos.length){
            _infos.add(NZIMConversationType.getZIMConversationType(infos[i].toInt()))
            i++
        }
    }
    return _infos
}
val oZIMMessageTypeList = fun(infos: UTSArray<ZIMMessageType>): ArrayList<NZIMMessageType> {
    val _infos: ArrayList<NZIMMessageType> = ArrayList<NZIMMessageType>()
    run {
        var i: Number = 0
        while(i < infos.length){
            _infos.add(NZIMMessageType.getZIMMessageType(infos[i].toInt()))
            i++
        }
    }
    return _infos
}
val mZIMUserInfo = fun(info: NZIMUserInfo): ZIMUserInfo {
    return ZIMUserInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, userExtendedData = info.userExtendedData)
}
val mZIMUserInfoList = fun(infos: ArrayList<NZIMUserInfo>): UTSArray<ZIMUserInfo> {
    val list: UTSArray<ZIMUserInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMUserInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMUserFullInfo = fun(info: NZIMUserFullInfo): ZIMUserFullInfo {
    return ZIMUserFullInfo(baseInfo = mZIMUserInfo(info.baseInfo), extendedData = info.extendedData)
}
val mZIMUserFullInfoList = fun(infos: ArrayList<NZIMUserFullInfo>): UTSArray<ZIMUserFullInfo> {
    val list: UTSArray<ZIMUserFullInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMUserFullInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMErrorUserInfoList = fun(infos: ArrayList<NZIMErrorUserInfo>): UTSArray<ZIMErrorUserInfo> {
    val list: UTSArray<ZIMErrorUserInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMErrorUserInfo(userID = info.userID, reason = info.reason))
            i++
        }
    }
    return list
}
val mZIMUserStatus = fun(info: NZIMUserStatus): ZIMUserStatus {
    return ZIMUserStatus(userID = info.userID, customStatus = info.customStatus, onlineStatus = info.onlineStatus.value(), onlinePlatforms = mZIMPlatformTypeList(info.onlinePlatforms), lastUpdateTime = info.lastUpdateTime, lastOnlineStatusUpdateTime = info.lastOnlineStatusUpdateTime, lastCustomStatusUpdateTime = info.lastCustomStatusUpdateTime)
}
val mZIMUserStatusList = fun(infos: ArrayList<NZIMUserStatus>): UTSArray<ZIMUserStatus> {
    val list: UTSArray<ZIMUserStatus> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMUserStatus(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMUserOfflinePushRule = fun(info: NZIMUserOfflinePushRule): ZIMUserOfflinePushRule {
    return ZIMUserOfflinePushRule(onlinePlatforms = UTSArray.fromNative(info.onlinePlatforms) as UTSArray<Number>, notToReceiveOfflinePushPlatforms = UTSArray.fromNative(info.notToReceiveOfflinePushPlatforms) as UTSArray<Number>)
}
val mZIMUserStatusSubscriptionList = fun(infos: ArrayList<NZIMUserStatusSubscription>): UTSArray<ZIMUserStatusSubscription> {
    val list: UTSArray<ZIMUserStatusSubscription> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMUserStatusSubscription(userStatus = mZIMUserStatus(info.userStatus), subscribeExpiredTime = info.subscribeExpiredTime))
            i++
        }
    }
    return list
}
val mZIMConversation = fun(info: NZIMConversation): ZIMConversation {
    val mentionedInfoList: UTSArray<ZIMMessageMentionedInfo> = _uA()
    if (info.mentionedInfoList != null && info.mentionedInfoList.size > 0) {
        run {
            var i: Number = 0
            while(i < info.mentionedInfoList.size){
                val item: NZIMMessageMentionedInfo = info.mentionedInfoList.get(i as Int)
                mentionedInfoList.push(ZIMMessageMentionedInfo(type = item.type.value(), fromUserID = item.fromUserID, messageID = item.messageID.toString(), messageSeq = item.messageSeq))
                i++
            }
        }
    }
    val map = ZIMConversation(conversationID = info.conversationID, conversationName = info.conversationName, conversationAlias = info.conversationAlias, conversationAvatarUrl = info.conversationAvatarUrl, type = info.type.value(), notificationStatus = info.notificationStatus.value(), unreadMessageCount = info.unreadMessageCount, orderKey = info.orderKey, isPinned = info.isPinned, pinnedTime = info.pinnedTime, draft = info.draft, marks = UTSArray.fromNative(info.marks) as UTSArray<Number>, mentionedInfoList = mentionedInfoList)
    if (info.lastMessage != null) {
        map.lastMessage = mZIMMessage(info.lastMessage)
    }
    if (info is NZIMGroupConversation) {
        map.isDisabled = info.isDisabled
        map.mutedExpiredTime = info.mutedExpiredTime
    }
    return map
}
val mZIMConversationList = fun(infos: ArrayList<NZIMConversation>): UTSArray<ZIMConversation> {
    val list: UTSArray<ZIMConversation> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMConversation(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMConversationChangeInfoList = fun(infos: ArrayList<NZIMConversationChangeInfo>): UTSArray<ZIMConversationChangeInfo> {
    val list: UTSArray<ZIMConversationChangeInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMConversationChangeInfo(event = info.event.value(), conversation = mZIMConversation(info.conversation)))
            i++
        }
    }
    return list
}
val oZIMConversationBaseInfoList = fun(infos: UTSArray<ZIMConversationBaseInfo>): ArrayList<NZIMConversationBaseInfo> {
    val _infos: ArrayList<NZIMConversationBaseInfo> = ArrayList<NZIMConversationBaseInfo>()
    run {
        var i: Number = 0
        while(i < infos.length){
            val item = infos[i]
            val info = NZIMConversationBaseInfo()
            info.conversationID = item.conversationID
            info.conversationType = NZIMConversationType.getZIMConversationType(item.conversationType.toInt())
            _infos.add(info)
            i++
        }
    }
    return _infos
}
val mZIMConversationBaseInfoList = fun(infos: ArrayList<NZIMConversationBaseInfo>): UTSArray<ZIMConversationBaseInfo> {
    val list: UTSArray<ZIMConversationBaseInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMConversationBaseInfo(conversationID = info.conversationID, conversationType = info.conversationType.value()))
            i++
        }
    }
    return list
}
val oZIMMessage = fun(info: ZIMMessage, isSend: Boolean): NZIMMessage {
    val type = info.type!!
    var obj = oZIMCombineMessage(info, isSend)
    if (unCombineMessageTypes.indexOf(type) == -1) {
        return obj
    }
    if (type == 2) {
        val bytes = info.message!! as UTSArray<Number>
        val arr = ByteArray(bytes.length as Int)
        run {
            var i: Number = 0
            while(i < bytes.length){
                arr[i as Int] = bytes[i].toByte()
                i++
            }
        }
        obj = NZIMCommandMessage(arr)
    } else if (type == 20) {
        obj = NZIMBarrageMessage((info.message ?: "") as String)
    } else if (type == 31) {
        obj = NZIMRevokeMessage()
        try {
            val clz = Class.forName("im.zego.zim.entity.ZIMRevokeMessage")
            var field = clz.getDeclaredField("revokeType")
            field.setAccessible(true)
            field.set(obj, NZIMRevokeType.getZIMRevokeType(info.revokeType!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("revokeStatus")
            field.setAccessible(true)
            field.set(obj, NZIMMessageRevokeStatus.getZIMMessageRevokeStatus(info.revokeStatus!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("originalMessageType")
            field.setAccessible(true)
            field.set(obj, NZIMMessageType.getZIMMessageType(info.originalMessageType!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("originalTextMessageContent")
            field.setAccessible(true)
            field.set(obj, info.originalTextMessageContent ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("revokeTimestamp")
            field.setAccessible(true)
            field.set(obj, info.revokeTimestamp ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("operatedUserID")
            field.setAccessible(true)
            field.set(obj, info.operatedUserID ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("revokeExtendedData")
            field.setAccessible(true)
            field.set(obj, info.revokeExtendedData ?: "")
            field.setAccessible(false)
        } catch (error: Throwable) {}
    } else if (type == 32) {
        val map = NZIMTipsMessage()
        obj = map
        map.event = NZIMTipsMessageEvent.getZIMTipsMessageEvent(info.event!!.toInt())
        if (info.operatedUser != null) {
            map.operatedUser = oZIMUserOrGroupMember(info.operatedUser!!)
        }
        if (info.targetUserList != null) {
            val _infos: ArrayList<NZIMUserInfo> = ArrayList<NZIMUserInfo>()
            run {
                var i: Number = 0
                while(i < info.targetUserList!!.length){
                    _infos.add(oZIMUserOrGroupMember(info.targetUserList!![i]))
                    i++
                }
            }
            map.targetUserList = _infos
        }
        if (info.changeInfo != null) {
            map.changeInfo = oZIMTipsMessageChangeInfo(info.changeInfo!!)
        }
    } else if (type == 100) {
        val messageList = ArrayList<NZIMMessage>()
        if (info.messageList != null) {
            run {
                var i: Number = 0
                while(i < info.messageList!!.length){
                    val v = info.messageList!![i] as ZIMMessage
                    if (v.type == 100) {
                        val msg = NZIMCombineMessage(v.title ?: "", v.summary ?: "", ArrayList<NZIMMessage>())
                        try {
                            val clz = Class.forName("im.zego.zim.entity.ZIMCombineMessage")
                            val field = clz.getDeclaredField("combineID")
                            field.setAccessible(true)
                            field.set(msg, v.combineID ?: "")
                            field.setAccessible(false)
                        } catch (error: Throwable) {}
                        setZIMMessageValue(msg, v, isSend)
                        messageList.add(msg)
                    } else {
                        messageList.add(oZIMCombineMessage(v, isSend))
                    }
                    i++
                }
            }
        }
        obj = NZIMCombineMessage(info.title ?: "", info.summary ?: "", messageList)
        try {
            val clz = Class.forName("im.zego.zim.entity.ZIMCombineMessage")
            val field = clz.getDeclaredField("combineID")
            field.setAccessible(true)
            field.set(obj, info.combineID ?: "")
            field.setAccessible(false)
        }
         catch (error: Throwable) {}
    }
    setZIMMessageValue(obj, info, isSend)
    return obj
}
val oZIMCombineMessage = fun(info: ZIMMessage, isSend: Boolean): NZIMMessage {
    val type = info.type
    var obj: NZIMMessage = NZIMMessage(NZIMMessageType.getZIMMessageType(type.toInt()))
    if (type == 1) {
        obj = NZIMTextMessage((info.message ?: "") as String)
    } else if (type == 200) {
        obj = NZIMCustomMessage((info.message ?: "") as String, (info.subType ?: 0).toInt())
        (obj as NZIMCustomMessage).searchedContent = info.searchedContent ?: ""
    } else if (type == 10) {
        obj = NZIMMultipleMessage()
        (obj as NZIMMultipleMessage).setMessageInfoList(oZIMMessageLiteInfoList(info.messageInfoList!!))
    } else if (type == 11) {
        obj = NZIMImageMessage((info.fileLocalPath ?: "") as String)
        (obj as NZIMImageMessage).setThumbnailDownloadUrl(info.thumbnailDownloadUrl ?: "")
        (obj as NZIMImageMessage).setLargeImageDownloadUrl(info.largeImageDownloadUrl ?: "")
        try {
            val clz = Class.forName("im.zego.zim.entity.ZIMImageMessage")
            var field = clz.getDeclaredField("thumbnailLocalPath")
            field.setAccessible(true)
            field.set(obj, info.thumbnailLocalPath ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("largeImageLocalPath")
            field.setAccessible(true)
            field.set(obj, info.largeImageLocalPath ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("originalImageWidth")
            field.setAccessible(true)
            field.set(obj, info.originalImageWidth ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("originalImageHeight")
            field.setAccessible(true)
            field.set(obj, info.originalImageHeight ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("thumbnailWidth")
            field.setAccessible(true)
            field.set(obj, info.thumbnailWidth ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("thumbnailHeight")
            field.setAccessible(true)
            field.set(obj, info.thumbnailHeight ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("largeImageWidth")
            field.setAccessible(true)
            field.set(obj, info.largeImageWidth ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("largeImageHeight")
            field.setAccessible(true)
            field.set(obj, info.largeImageHeight ?: 0)
            field.setAccessible(false)
        } catch (error: Throwable) {}
    } else if (type == 12) {
        obj = NZIMFileMessage((info.fileLocalPath ?: "") as String)
    } else if (type == 13) {
        obj = NZIMAudioMessage((info.fileLocalPath ?: "") as String, (info.audioDuration ?: 0).toLong())
    } else if (type == 14) {
        obj = NZIMVideoMessage((info.fileLocalPath ?: "") as String, (info.videoDuration ?: 0).toLong())
        try {
            val clz = Class.forName("im.zego.zim.entity.ZIMVideoMessage")
            var field = clz.getDeclaredField("videoFirstFrameDownloadUrl")
            field.setAccessible(true)
            field.set(obj, info.videoFirstFrameDownloadUrl ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("videoFirstFrameLocalPath")
            field.setAccessible(true)
            field.set(obj, info.videoFirstFrameLocalPath ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("videoFirstFrameWidth")
            field.setAccessible(true)
            field.set(obj, info.videoFirstFrameWidth ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("videoFirstFrameHeight")
            field.setAccessible(true)
            field.set(obj, info.videoFirstFrameHeight ?: 0)
            field.setAccessible(false)
        }
         catch (error: Throwable) {}
    }
    if (obj is NZIMMediaMessage) {
        try {
            (obj as NZIMMediaMessage).setFileDownloadUrl(info.fileDownloadUrl ?: "")
            val clz = Class.forName("im.zego.zim.entity.ZIMMediaMessage")
            var field = clz.getDeclaredField("fileUID")
            field.setAccessible(true)
            field.set(obj, info.fileUID ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("fileName")
            field.setAccessible(true)
            field.set(obj, info.fileName ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("fileSize")
            field.setAccessible(true)
            field.set(obj, info.fileSize ?: 0)
            field.setAccessible(false)
        }
         catch (error: Throwable) {}
    }
    setZIMMessageValue(obj, info, isSend)
    return obj
}
val setZIMMessageValue = fun(obj: NZIMMessage, info: ZIMMessage, isSend: Boolean){
    if (info.mentionedUserIDs != null) {
        obj.setMentionedUserIDs(oStringArray(info.mentionedUserIDs!!))
    }
    obj.setIsMentionAll(info.isMentionAll ?: false)
    obj.extendedData = info.extendedData ?: ""
    obj.localExtendedData = info.localExtendedData ?: ""
    if (!isSend) {
        try {
            val clz = Class.forName("im.zego.zim.entity.ZIMMessage")
            var field = clz.getDeclaredField("messageID")
            field.setAccessible(true)
            field.set(obj, if (info.messageID != null && info.messageID != "") {
                parseInt(info.messageID!!, 10).toLong()
            } else {
                0
            }
            )
            field.setAccessible(false)
            field = clz.getDeclaredField("localMessageID")
            field.setAccessible(true)
            field.set(obj, if (info.localMessageID != null && info.localMessageID != "") {
                parseInt(info.localMessageID!!, 10).toLong()
            } else {
                0
            }
            )
            field.setAccessible(false)
            if (info.repliedInfo != null) {
                field = clz.getDeclaredField("repliedInfo")
                field.setAccessible(true)
                field.set(obj, oZIMMessageRepliedInfo(info.repliedInfo!!))
                field.setAccessible(false)
            }
            field = clz.getDeclaredField("conversationType")
            field.setAccessible(true)
            field.set(obj, NZIMConversationType.getZIMConversationType(info.conversationType!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("direction")
            field.setAccessible(true)
            field.set(obj, NZIMMessageDirection.getZIMMessageDirection(info.direction!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("sentStatus")
            field.setAccessible(true)
            field.set(obj, NZIMMessageSentStatus.getZIMMessageSentStatus(info.sentStatus!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("receiptStatus")
            field.setAccessible(true)
            field.set(obj, NZIMMessageReceiptStatus.getZIMMessageReceiptStatus(info.receiptStatus!!.toInt()))
            field.setAccessible(false)
            field = clz.getDeclaredField("isUserInserted")
            field.setAccessible(true)
            field.set(obj, info.isUserInserted ?: false)
            field.setAccessible(false)
            field = clz.getDeclaredField("isServerMessage")
            field.setAccessible(true)
            field.set(obj, info.isServerMessage ?: false)
            field.setAccessible(false)
            field = clz.getDeclaredField("isBroadcastMessage")
            field.setAccessible(true)
            field.set(obj, info.isBroadcastMessage ?: false)
            field.setAccessible(false)
            field = clz.getDeclaredField("isGroupTargetedMessage")
            field.setAccessible(true)
            field.set(obj, info.isGroupTargetedMessage ?: false)
            field.setAccessible(false)
            field = clz.getDeclaredField("messageSeq")
            field.setAccessible(true)
            field.set(obj, info.messageSeq ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("conversationSeq")
            field.setAccessible(true)
            field.set(obj, info.messageSeq ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("orderKey")
            field.setAccessible(true)
            field.set(obj, info.orderKey ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("timestamp")
            field.setAccessible(true)
            field.set(obj, info.timestamp ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("rootRepliedCount")
            field.setAccessible(true)
            field.set(obj, info.rootRepliedCount ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("editedTime")
            field.setAccessible(true)
            field.set(obj, info.editedTime ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("editorUserID")
            field.setAccessible(true)
            field.set(obj, info.editorUserID ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("pinnedTime")
            field.setAccessible(true)
            field.set(obj, info.pinnedTime ?: 0)
            field.setAccessible(false)
            field = clz.getDeclaredField("pinnedUserID")
            field.setAccessible(true)
            field.set(obj, info.pinnedUserID ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("senderUserID")
            field.setAccessible(true)
            field.set(obj, info.senderUserID ?: "")
            field.setAccessible(false)
            field = clz.getDeclaredField("conversationID")
            field.setAccessible(true)
            field.set(obj, info.conversationID ?: "")
            field.setAccessible(false)
        }
         catch (error: Throwable) {}
    }
}
val mZIMMessage = fun(info: NZIMMessage): ZIMMessage {
    val type = info.getType().value() as ZIMMessageType
    val map = mZIMCombineMessage(info)
    if (unCombineMessageTypes.indexOf(type) == -1) {
        return map
    }
    if (type == 2) {
        val bytes: UTSArray<Number> = _uA()
        val arr = UTSArray.fromNative((info as NZIMCommandMessage).message) as ArrayList<Number>
        run {
            var i: Number = 0
            while(i < arr.size){
                var b = arr.get(i as Int)
                bytes.push(if (b < 0) {
                    256 + b
                } else {
                    b
                })
                i++
            }
        }
        map.message = bytes
    } else if (type == 20) {
        map.message = (info as NZIMBarrageMessage).message
    } else if (type == 31) {
        val _info = info as NZIMRevokeMessage
        map.revokeType = _info.getRevokeType().value()
        map.revokeStatus = _info.getRevokeStatus().value()
        map.originalMessageType = _info.getOriginalMessageType().value()
        map.originalTextMessageContent = _info.getOriginalTextMessageContent()
        map.revokeTimestamp = _info.getRevokeTimestamp()
        map.operatedUserID = _info.getOperatedUserID()
        map.revokeExtendedData = _info.getRevokeExtendedData()
    } else if (type == 32) {
        val _info = info as NZIMTipsMessage
        map.event = _info.event.value()
        map.operatedUser = mZIMUserOrGroupMember(_info.operatedUser)
        map.targetUserList = mZIMUserOrGroupMemberList(_info.targetUserList)
        if (_info.changeInfo != null) {
            map.changeInfo = mZIMTipsMessageChangeInfo(_info.changeInfo!!)
        }
    } else if (type == 100) {
        val _info = info as NZIMCombineMessage
        map.title = _info.title
        map.summary = _info.summary
        map.combineID = _info.getCombineID()
        val list: UTSArray<ZIMMessage> = _uA()
        run {
            var i: Number = 0
            while(i < _info.messageList.size){
                val v = _info.messageList.get(i as Int) as NZIMMessage
                val msg = mZIMCombineMessage(v)
                if (msg.type == 100) {
                    val _v = v as NZIMCombineMessage
                    msg.title = _v.title
                    msg.summary = _v.summary
                    msg.combineID = _v.getCombineID()
                    msg.messageList = _uA()
                }
                list.push(msg)
                i++
            }
        }
        map.messageList = list as UTSArray<Any>
    }
    return map
}
val mZIMCombineMessage = fun(info: NZIMMessage): ZIMMessage {
    val type = info.getType().value() as ZIMMessageType
    val map = ZIMMessage(type = type)
    val messageID = info.getMessageID().toString()
    map.extendedData = info.extendedData
    map.localExtendedData = info.localExtendedData
    map.isMentionAll = info.isMentionAll()
    map.mentionedUserIDs = UTSArray.fromNative(info.getMentionedUserIDs()) as UTSArray<String>
    map.messageID = if (messageID.length > 1) {
        messageID
    } else {
        ""
    }
    map.localMessageID = info.getLocalMessageID().toString()
    map.senderUserID = info.getSenderUserID()
    map.timestamp = info.getTimestamp()
    map.messageSeq = info.getMessageSeq()
    map.orderKey = info.getOrderKey()
    map.conversationID = info.getConversationID()
    map.conversationType = info.getConversationType().value()
    map.direction = info.getDirection().value()
    map.sentStatus = info.getSentStatus().value()
    map.receiptStatus = info.getReceiptStatus().value()
    map.isUserInserted = info.isUserInserted()
    map.isServerMessage = info.isServerMessage()
    map.isBroadcastMessage = info.isBroadcastMessage()
    map.isGroupTargetedMessage = info.isGroupTargetedMessage()
    map.reactions = mZIMMessageReactionList(info.getReactions())
    map.rootRepliedCount = info.getRootRepliedCount()
    map.editorUserID = info.getEditorUserID()
    map.editedTime = info.getEditedTime()
    map.pinnedUserID = info.getPinnedUserID()
    map.pinnedTime = info.getPinnedTime()
    val repliedInfo = info.getRepliedInfo()
    if (repliedInfo != null) {
        map.repliedInfo = mZIMMessageRepliedInfo(repliedInfo!!)
    }
    if (type == 1) {
        map.message = (info as NZIMTextMessage).message
    } else if (type == 200) {
        val _info = info as NZIMCustomMessage
        map.message = _info.message
        map.subType = _info.subType
        map.searchedContent = _info.searchedContent
    } else if (type == 10) {
        map.messageInfoList = mZIMMessageLiteInfoList((info as NZIMMultipleMessage).getMessageInfoList())
    } else if (type == 11) {
        val _info = info as NZIMImageMessage
        map.thumbnailDownloadUrl = _info.getThumbnailDownloadUrl()
        map.thumbnailLocalPath = _info.getThumbnailLocalPath()
        map.largeImageDownloadUrl = _info.getLargeImageDownloadUrl()
        map.largeImageLocalPath = _info.getLargeImageLocalPath()
        map.originalImageWidth = _info.getOriginalImageWidth()
        map.originalImageHeight = _info.getOriginalImageHeight()
        map.thumbnailWidth = _info.getThumbnailWidth()
        map.thumbnailHeight = _info.getThumbnailHeight()
        map.largeImageWidth = _info.getLargeImageWidth()
        map.largeImageHeight = _info.getLargeImageHeight()
    } else if (type == 13) {
        map.audioDuration = (info as NZIMAudioMessage).getAudioDuration()
    } else if (type == 14) {
        val _info = info as NZIMVideoMessage
        map.videoDuration = _info.getVideoDuration()
        map.videoFirstFrameDownloadUrl = _info.getVideoFirstFrameDownloadUrl()
        map.videoFirstFrameLocalPath = _info.getVideoFirstFrameLocalPath()
        map.videoFirstFrameWidth = _info.getVideoFirstFrameWidth()
        map.videoFirstFrameHeight = _info.getVideoFirstFrameHeight()
    }
    if (info is NZIMMediaMessage) {
        val _info = info as NZIMMediaMessage
        map.fileDownloadUrl = _info.getFileDownloadUrl()
        map.fileLocalPath = _info.getFileLocalPath()
        map.fileUID = _info.getFileUID()
        map.fileName = _info.getFileName()
        map.fileSize = _info.getFileSize()
    }
    return map
}
val oZIMMessageLiteInfo = fun(info: ZIMMessageLiteInfo): NZIMMessageLiteInfo {
    val type = info.type!!
    var obj = oZIMMultipleMessageLiteInfo(info)
    if (multipleMessageTypes.indexOf(type) != -1) {
        return obj
    }
    if (type == 31) {
        obj = NZIMRevokeMessageLiteInfo()
    } else if (type == 100) {
        obj = NZIMCombineMessageLiteInfo()
        (obj as NZIMCombineMessageLiteInfo).title = info.title ?: ""
        (obj as NZIMCombineMessageLiteInfo).summary = info.summary ?: ""
    } else if (type == 10) {
        obj = NZIMMultipleMessageLiteInfo()
        if (info.messageInfoList != null) {
            val _infos: ArrayList<NZIMMessageLiteInfo> = ArrayList<NZIMMessageLiteInfo>()
            run {
                var i: Number = 0
                while(i < info.messageInfoList!!.length){
                    _infos.add(oZIMMultipleMessageLiteInfo(info.messageInfoList!![i] as ZIMMessageLiteInfo))
                    i++
                }
            }
            (obj as NZIMMultipleMessageLiteInfo).messageInfoList = _infos
        }
    }
    return obj
}
val oZIMMultipleMessageLiteInfo = fun(info: ZIMMessageLiteInfo): NZIMMessageLiteInfo {
    var obj: NZIMMessageLiteInfo = NZIMMessageLiteInfo()
    val type = info.type
    if (type == 1) {
        obj = NZIMTextMessageLiteInfo()
        (obj as NZIMTextMessageLiteInfo).message = info.message ?: ""
    } else if (type == 200) {
        val map = NZIMCustomMessageLiteInfo()
        obj = map
        map.message = info.message ?: ""
        map.subType = (info.subType ?: 0) as Int
        map.searchedContent = info.searchedContent ?: ""
    } else if (type == 11) {
        val map = NZIMImageMessageLiteInfo()
        obj = map
        map.thumbnailDownloadUrl = info.thumbnailDownloadUrl ?: ""
        map.thumbnailLocalPath = info.thumbnailLocalPath ?: ""
        map.largeImageDownloadUrl = info.largeImageDownloadUrl ?: ""
        map.largeImageLocalPath = info.largeImageLocalPath ?: ""
        map.originalImageWidth = (info.originalImageWidth ?: 0) as Int
        map.originalImageHeight = (info.originalImageHeight ?: 0) as Int
        map.thumbnailWidth = (info.thumbnailWidth ?: 0) as Int
        map.thumbnailHeight = (info.thumbnailHeight ?: 0) as Int
        map.largeImageWidth = (info.largeImageWidth ?: 0) as Int
        map.largeImageHeight = (info.largeImageHeight ?: 0) as Int
    } else if (type == 12) {
        obj = NZIMFileMessageLiteInfo()
    } else if (type == 13) {
        obj = NZIMAudioMessageLiteInfo()
        (obj as NZIMAudioMessageLiteInfo).audioDuration = (info.audioDuration ?: 0).toLong()
    } else if (type == 14) {
        val map = NZIMVideoMessageLiteInfo()
        obj = map
        map.videoDuration = (info.videoDuration ?: 0).toLong()
        map.videoFirstFrameDownloadUrl = info.videoFirstFrameDownloadUrl ?: ""
        map.videoFirstFrameLocalPath = info.videoFirstFrameLocalPath ?: ""
        map.videoFirstFrameWidth = (info.videoFirstFrameWidth ?: 0) as Int
        map.videoFirstFrameHeight = (info.videoFirstFrameHeight ?: 0) as Int
    }
    if (obj is NZIMMediaMessageLiteInfo) {
        val map = obj as NZIMMediaMessageLiteInfo
        map.fileDownloadUrl = info.fileDownloadUrl ?: ""
        map.fileLocalPath = (info.fileLocalPath ?: "") as String
        map.fileName = info.fileName ?: ""
        map.fileSize = (info.fileSize ?: 0).toLong()
    }
    return obj
}
val mZIMMessageLiteInfo = fun(info: NZIMMessageLiteInfo): ZIMMessageLiteInfo {
    val type = info.type.value() as ZIMMessageType
    val map = mZIMMultipleMessageLiteInfo(info)
    if (multipleMessageTypes.indexOf(type) != -1) {
        return map
    }
    if (type == 100) {
        map.title = (info as NZIMCombineMessageLiteInfo).title
        map.summary = (info as NZIMCombineMessageLiteInfo).summary
    } else if (type == 10) {
        val infos = (info as NZIMMultipleMessageLiteInfo).messageInfoList as ArrayList<NZIMMessageLiteInfo>
        val list: UTSArray<ZIMMessageLiteInfo> = _uA()
        run {
            var i: Number = 0
            while(i < infos.size){
                list.push(mZIMMultipleMessageLiteInfo(infos.get(i as Int)))
                i++
            }
        }
        map.messageInfoList = list as UTSArray<Any>
    }
    return map
}
val mZIMMultipleMessageLiteInfo = fun(info: NZIMMessageLiteInfo): ZIMMessageLiteInfo {
    val type = info.type.value() as ZIMMessageType
    val map = ZIMMessageLiteInfo(type = type)
    if (type == 1) {
        map.message = (info as NZIMTextMessageLiteInfo).message
    } else if (type == 200) {
        val _info = info as NZIMCustomMessageLiteInfo
        map.message = _info.message
        map.subType = _info.subType
        map.searchedContent = _info.searchedContent
    } else if (type == 11) {
        val _info = info as NZIMImageMessageLiteInfo
        map.thumbnailDownloadUrl = _info.thumbnailDownloadUrl
        map.thumbnailLocalPath = _info.thumbnailLocalPath
        map.largeImageDownloadUrl = _info.largeImageDownloadUrl
        map.largeImageLocalPath = _info.largeImageLocalPath
        map.originalImageWidth = _info.originalImageWidth
        map.originalImageHeight = _info.originalImageHeight
        map.thumbnailWidth = _info.thumbnailWidth
        map.thumbnailHeight = _info.thumbnailHeight
        map.largeImageWidth = _info.largeImageWidth
        map.largeImageHeight = _info.largeImageHeight
    } else if (type == 13) {
        map.audioDuration = (info as NZIMAudioMessageLiteInfo).audioDuration
    } else if (type == 14) {
        val _info = info as NZIMVideoMessageLiteInfo
        map.videoDuration = _info.videoDuration
        map.videoFirstFrameDownloadUrl = _info.videoFirstFrameDownloadUrl
        map.videoFirstFrameLocalPath = _info.videoFirstFrameLocalPath
        map.videoFirstFrameWidth = _info.videoFirstFrameWidth
        map.videoFirstFrameHeight = _info.videoFirstFrameHeight
    }
    if (info is NZIMMediaMessageLiteInfo) {
        val _info = info as NZIMMediaMessageLiteInfo
        map.fileDownloadUrl = _info.fileDownloadUrl
        map.fileLocalPath = _info.fileLocalPath
        map.fileName = _info.fileName
        map.fileSize = _info.fileSize
    }
    return map
}
val oZIMMessageList = fun(infos: UTSArray<ZIMMessage>): ArrayList<NZIMMessage> {
    val _infos: ArrayList<NZIMMessage> = ArrayList<NZIMMessage>()
    run {
        var i: Number = 0
        while(i < infos.length){
            _infos.add(oZIMMessage(infos[i], false))
            i++
        }
    }
    return _infos
}
val mZIMMessageList = fun(infos: ArrayList<NZIMMessage>): UTSArray<ZIMMessage> {
    val list: UTSArray<ZIMMessage> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMMessage(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val oZIMMessageLiteInfoList = fun(infos: UTSArray<ZIMMessageLiteInfo>): ArrayList<NZIMMessageLiteInfo> {
    val _infos: ArrayList<NZIMMessageLiteInfo> = ArrayList<NZIMMessageLiteInfo>()
    run {
        var i: Number = 0
        while(i < infos.length){
            _infos.add(oZIMMessageLiteInfo(infos[i]))
            i++
        }
    }
    return _infos
}
val mZIMMessageLiteInfoList = fun(infos: ArrayList<NZIMMessageLiteInfo>): UTSArray<ZIMMessageLiteInfo> {
    val list: UTSArray<ZIMMessageLiteInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMMessageLiteInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMMessageSentStatusChangeInfoList = fun(infos: ArrayList<NZIMMessageSentStatusChangeInfo>): UTSArray<ZIMMessageSentStatusChangeInfo> {
    val list: UTSArray<ZIMMessageSentStatusChangeInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMMessageSentStatusChangeInfo(reason = info.reason, status = info.status.value(), message = mZIMMessage(info.message)))
            i++
        }
    }
    return list
}
val mZIMMessageReactionUserInfoList = fun(infos: ArrayList<NZIMMessageReactionUserInfo>): UTSArray<ZIMMessageReactionUserInfo> {
    val list: UTSArray<ZIMMessageReactionUserInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(ZIMMessageReactionUserInfo(userID = infos.get(i as Int).userID))
            i++
        }
    }
    return list
}
val mZIMMessageReaction = fun(info: NZIMMessageReaction): ZIMMessageReaction {
    return ZIMMessageReaction(conversationID = info.conversationID, conversationType = info.conversationType.value(), reactionType = info.reactionType, isSelfIncluded = info.isSelfIncluded, messageID = info.messageID.toString(), totalCount = info.totalCount, userList = mZIMMessageReactionUserInfoList(info.userList))
}
val mZIMMessageReactionList = fun(infos: ArrayList<NZIMMessageReaction>): UTSArray<ZIMMessageReaction> {
    val list: UTSArray<ZIMMessageReaction> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMMessageReaction(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMMessageReceiptInfoList = fun(infos: ArrayList<NZIMMessageReceiptInfo>): UTSArray<ZIMMessageReceiptInfo> {
    val list: UTSArray<ZIMMessageReceiptInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMMessageReceiptInfo(conversationID = info.conversationID, conversationType = info.conversationType.value(), status = info.status.value(), messageID = info.messageID.toString(), readMemberCount = info.readMemberCount, unreadMemberCount = info.unreadMemberCount, isSelfOperated = info.isSelfOperated, readTime = info.readTime.toLong()))
            i++
        }
    }
    return list
}
val oZIMMessageRepliedInfo = fun(info: ZIMMessageRepliedInfo): NZIMMessageRepliedInfo {
    val obj = NZIMMessageRepliedInfo()
    obj.state = NZIMMessageRepliedInfoState.getZIMMessageRepliedInfoState(info.state.toInt())
    obj.messageSeq = info.messageSeq.toLong()
    obj.messageID = info.messageID.toLong()
    obj.sentTime = info.sentTime.toLong()
    obj.senderUserID = info.senderUserID
    obj.messageInfo = oZIMMessageLiteInfo(info.messageInfo)
    return obj
}
val mZIMMessageRepliedInfo = fun(info: NZIMMessageRepliedInfo): ZIMMessageRepliedInfo {
    return ZIMMessageRepliedInfo(state = info.state.value(), messageSeq = info.messageSeq, messageID = info.messageID.toString(), senderUserID = info.senderUserID, sentTime = info.sentTime, messageInfo = mZIMMessageLiteInfo(info.messageInfo))
}
val mZIMMessageRootRepliedCountInfoList = fun(infos: ArrayList<NZIMMessageRootRepliedCountInfo>): UTSArray<ZIMMessageRootRepliedCountInfo> {
    val list: UTSArray<ZIMMessageRootRepliedCountInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMMessageRootRepliedCountInfo(conversationID = info.conversationID, conversationType = info.conversationType.value(), count = info.count, messageID = info.messageID.toString()))
            i++
        }
    }
    return list
}
val mZIMMessagePinStatusChangeInfoList = fun(infos: ArrayList<NZIMMessagePinStatusChangeInfo>): UTSArray<ZIMMessagePinStatusChangeInfo> {
    val list: UTSArray<ZIMMessagePinStatusChangeInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMMessagePinStatusChangeInfo(pinStatus = info.getPinStatus().value(), message = mZIMMessage(info.getMessage())))
            i++
        }
    }
    return list
}
val oZIMTipsMessageChangeInfo = fun(info: ZIMTipsMessageChangeInfo): NZIMTipsMessageChangeInfo {
    val type = info.type
    if (type < 10) {
        return NZIMTipsMessageGroupChangeInfo()
    } else if (type >= 10 && type < 20) {
        return NZIMTipsMessageGroupMemberChangeInfo()
    } else if (type == 21) {
        return NZIMTipsMessagePinStatusChangeInfo()
    }
    return NZIMTipsMessageChangeInfo()
}
val mZIMTipsMessageChangeInfo = fun(info: NZIMTipsMessageChangeInfo): ZIMTipsMessageChangeInfo {
    val type = info.type.value() as ZIMTipsMessageChangeInfoType
    val map = ZIMTipsMessageChangeInfo(type = type)
    if (type < 10) {
        val _info = info as NZIMTipsMessageGroupChangeInfo
        map.groupDataFlag = _info.groupDataFlag
        map.groupName = _info.groupName
        map.groupAvatarUrl = _info.groupAvatarUrl
        map.groupNotice = _info.groupNotice
        if (_info.groupMutedInfo != null) {
            map.groupMutedInfo = mZIMGroupMuteInfo(_info.groupMutedInfo!!)
        }
    } else if (type >= 10 && type < 20) {
        val _info = info as NZIMTipsMessageGroupMemberChangeInfo
        map.memberRole = _info.memberRole
        map.muteExpiredTime = _info.muteExpiredTime
        if (_info.groupNewOwner != null) {
            map.groupNewOwner = mZIMGroupMemberSimpleInfo(_info.groupNewOwner!!)
        }
    } else if (type == 21) {
        val _info = info as NZIMTipsMessagePinStatusChangeInfo
        map.isPinned = _info.isPinned
    }
    return map
}
val mZIMConversationSearchInfoList = fun(infos: ArrayList<NZIMConversationSearchInfo>): UTSArray<ZIMConversationSearchInfo> {
    val list: UTSArray<ZIMConversationSearchInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMConversationSearchInfo(conversationID = info.conversationID, conversationType = info.conversationType.value(), totalMessageCount = info.totalMessageCount, messageList = mZIMMessageList(info.messageList)))
            i++
        }
    }
    return list
}
val oZIMMessageSendConfig = fun(config: ZIMMessageSendConfig): NZIMMessageSendConfig {
    val _config: NZIMMessageSendConfig = NZIMMessageSendConfig()
    _config.priority = NZIMMessagePriority.getZIMMessagePriority(config.priority.toInt())
    _config.hasReceipt = config.hasReceipt ?: false
    _config.isRetrySend = config.isRetrySend ?: false
    _config.isNotifyMentionedUsers = config.isNotifyMentionedUsers ?: true
    _config.disableUnreadMessageCount = config.disableUnreadMessageCount ?: false
    if (config.pushConfig != null) {
        _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
    }
    return _config
}
val oZIMMessageSearchConfig = fun(config: ZIMMessageSearchConfig, nextMessageMap: Map<String, NZIMMessage>): NZIMMessageSearchConfig {
    val _config: NZIMMessageSearchConfig = NZIMMessageSearchConfig()
    _config.keywords = config.keywords ?: _uA()
    _config.senderUserIDs = config.senderUserIDs ?: _uA()
    _config.subMessageTypes = (config.subMessageTypes ?: _uA()) as ArrayList<Int>
    _config.messageTypes = oZIMMessageTypeList(config.messageTypes ?: _uA())
    _config.startTime = (config.startTime ?: 0).toLong()
    _config.endTime = (config.endTime ?: 0).toLong()
    _config.count = (config.count ?: 0) as Int
    _config.order = NZIMMessageOrder.getZIMMessageOrder((config.order ?: 0).toInt())
    if (config.nextMessage != null) {
        _config.nextMessage = nextMessageMap.get(config.nextMessage!!)
    }
    return _config
}
val mZIMRoomFullInfo = fun(info: NZIMRoomFullInfo): ZIMRoomFullInfo {
    return ZIMRoomFullInfo(baseInfo = ZIMRoomInfo(roomID = info.baseInfo.roomID, roomName = info.baseInfo.roomName))
}
val mZIMRoomMemberInfoList = fun(infos: ArrayList<NZIMRoomMemberInfo>): UTSArray<ZIMRoomMemberInfo> {
    val list: UTSArray<ZIMRoomMemberInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMRoomMemberInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, userExtendedData = info.userExtendedData))
            i++
        }
    }
    return list
}
val mZIMRoomMemberAttributesInfo = fun(info: NZIMRoomMemberAttributesInfo): ZIMRoomMemberAttributesInfo {
    return ZIMRoomMemberAttributesInfo(userID = info.userID, attributes = mMap(info.attributes))
}
val mZIMRoomMemberAttributesInfoList = fun(infos: ArrayList<NZIMRoomMemberAttributesInfo>): UTSArray<ZIMRoomMemberAttributesInfo> {
    val list: UTSArray<ZIMRoomMemberAttributesInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMRoomMemberAttributesInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMRoomAttributesUpdateInfoList = fun(infos: ArrayList<NZIMRoomAttributesUpdateInfo>): UTSArray<ZIMRoomAttributesUpdateInfo> {
    val list: UTSArray<ZIMRoomAttributesUpdateInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMRoomAttributesUpdateInfo(action = info.action.value(), roomAttributes = mMap(info.roomAttributes)))
            i++
        }
    }
    return list
}
val mZIMRoomMemberAttributesUpdateInfoList = fun(infos: ArrayList<NZIMRoomMemberAttributesUpdateInfo>): UTSArray<ZIMRoomMemberAttributesUpdateInfo> {
    val list: UTSArray<ZIMRoomMemberAttributesUpdateInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(ZIMRoomMemberAttributesUpdateInfo(attributesInfo = mZIMRoomMemberAttributesInfo(infos.get(i as Int).attributesInfo)))
            i++
        }
    }
    return list
}
val mZIMRoomMemberAttributesOperatedInfoList = fun(infos: ArrayList<NZIMRoomMemberAttributesOperatedInfo>): UTSArray<ZIMRoomMemberAttributesOperatedInfo> {
    val list: UTSArray<ZIMRoomMemberAttributesOperatedInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMRoomMemberAttributesOperatedInfo(attributesInfo = mZIMRoomMemberAttributesInfo(info.attributesInfo), errorKeys = UTSArray.fromNative(info.errorKeys) as UTSArray<String>))
            i++
        }
    }
    return list
}
val oZIMRoomInfo = fun(info: ZIMRoomInfo): NZIMRoomInfo {
    val obj: NZIMRoomInfo = NZIMRoomInfo()
    obj.roomID = info.roomID
    obj.roomName = info.roomName
    return obj
}
val oZIMRoomAdvancedConfig = fun(config: ZIMRoomAdvancedConfig?): NZIMRoomAdvancedConfig {
    val _config: NZIMRoomAdvancedConfig = NZIMRoomAdvancedConfig()
    if (config != null) {
        _config.roomAttributes = oMap(config!!.roomAttributes ?: _uO())
        _config.roomDestroyDelayTime = (config!!.roomDestroyDelayTime ?: 0) as Int
    }
    return _config
}
val mZIMGroupInfo = fun(info: NZIMGroupInfo): ZIMGroupInfo {
    return ZIMGroupInfo(groupID = info.groupID, groupName = info.groupName, groupAvatarUrl = info.groupAvatarUrl)
}
val mZIMGroupList = fun(infos: ArrayList<NZIMGroup>): UTSArray<ZIMGroup> {
    val list: UTSArray<ZIMGroup> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMGroup(baseInfo = mZIMGroupInfo(info.baseInfo), groupAlias = info.groupAlias, notificationStatus = info.notificationStatus.value()))
            i++
        }
    }
    return list
}
val mZIMGroupMuteInfo = fun(info: NZIMGroupMuteInfo): ZIMGroupMuteInfo {
    return ZIMGroupMuteInfo(mode = info.mode.value(), expiredTime = info.expiredTime, roles = UTSArray.fromNative(info.roles) as UTSArray<Number>)
}
val mZIMGroupVerifyInfo = fun(info: NZIMGroupVerifyInfo): ZIMGroupVerifyInfo {
    return ZIMGroupVerifyInfo(joinMode = info.joinMode.value(), inviteMode = info.inviteMode.value(), beInviteMode = info.beInviteMode.value())
}
val mZIMGroupOperatedInfo = fun(info: NZIMGroupOperatedInfo): ZIMGroupOperatedInfo {
    return ZIMGroupOperatedInfo(userID = info.userID, userName = info.userName, memberRole = info.memberRole, memberNickname = info.memberNickname)
}
val oZIMUserOrGroupMember = fun(info: ZIMGroupMemberSimpleInfo): NZIMUserInfo {
    val obj = NZIMGroupMemberSimpleInfo()
    obj.userID = info.userID
    obj.userName = info.userName
    obj.userAvatarUrl = info.userAvatarUrl
    obj.memberRole = (info as ZIMGroupMemberSimpleInfo).memberRole as Int
    obj.memberNickname = (info as ZIMGroupMemberSimpleInfo).memberNickname
    return obj
}
val mZIMUserOrGroupMember = fun(info: NZIMUserInfo): ZIMGroupMemberSimpleInfo {
    val map = ZIMGroupMemberSimpleInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, memberRole = 0, memberNickname = "")
    if (info is NZIMGroupMemberSimpleInfo) {
        map.memberRole = info.memberRole
        map.memberNickname = info.memberNickname
    }
    return map
}
val mZIMUserOrGroupMemberList = fun(infos: ArrayList<NZIMUserInfo>): UTSArray<ZIMGroupMemberSimpleInfo> {
    val list: UTSArray<ZIMGroupMemberSimpleInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMUserOrGroupMember(infos.get(i as Int))!!)
            i++
        }
    }
    return list
}
val mZIMGroupMemberSimpleInfo = fun(info: NZIMGroupMemberSimpleInfo): ZIMGroupMemberSimpleInfo {
    return ZIMGroupMemberSimpleInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, memberRole = info.memberRole, memberNickname = info.memberNickname)
}
val mZIMGroupMemberInfo = fun(info: NZIMGroupMemberInfo): ZIMGroupMemberInfo {
    val groupEnterInfo = ZIMGroupEnterInfo(enterTime = info.groupEnterInfo.enterTime, enterType = info.groupEnterInfo.enterType.value())
    if (info.groupEnterInfo.operatedUser != null) {
        groupEnterInfo.operatedUser = mZIMGroupMemberSimpleInfo(info.groupEnterInfo.operatedUser!!)
    }
    return ZIMGroupMemberInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, memberRole = info.memberRole, memberNickname = info.memberNickname, muteExpiredTime = info.muteExpiredTime, groupEnterInfo = groupEnterInfo)
}
val mZIMGroupMemberInfoList = fun(infos: ArrayList<NZIMGroupMemberInfo>): UTSArray<ZIMGroupMemberInfo> {
    val list: UTSArray<ZIMGroupMemberInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMGroupMemberInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMGroupFullInfo = fun(info: NZIMGroupFullInfo): ZIMGroupFullInfo {
    val map = ZIMGroupFullInfo(baseInfo = mZIMGroupInfo(info.baseInfo), groupAlias = info.groupAlias, groupNotice = info.groupNotice, groupAttributes = mMap(info.groupAttributes), notificationStatus = info.notificationStatus.value(), createTime = info.createTime, maxMemberCount = info.maxMemberCount, mutedInfo = mZIMGroupMuteInfo(info.mutedInfo), verifyInfo = mZIMGroupVerifyInfo(info.verifyInfo))
    return map
}
val mZIMGroupApplicationInfoList = fun(infos: ArrayList<NZIMGroupApplicationInfo>): UTSArray<ZIMGroupApplicationInfo> {
    val list: UTSArray<ZIMGroupApplicationInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            val json = ZIMGroupApplicationInfo(type = info.type.value(), state = info.state.value(), createTime = info.createTime, updateTime = info.updateTime, wording = info.wording, applyUser = mZIMUserInfo(info.applyUser), groupInfo = mZIMGroupInfo(info.groupInfo))
            if (info.operatedUser != null) {
                json.operatedUser = mZIMGroupMemberSimpleInfo(info.operatedUser!!)
            }
            list.push(json)
            i++
        }
    }
    return list
}
val mZIMGroupAttributesUpdateInfoList = fun(infos: ArrayList<NZIMGroupAttributesUpdateInfo>): UTSArray<ZIMGroupAttributesUpdateInfo> {
    val list: UTSArray<ZIMGroupAttributesUpdateInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMGroupAttributesUpdateInfo(action = info.action.value(), groupAttributes = mMap(info.groupAttributes)))
            i++
        }
    }
    return list
}
val mZIMGroupSearchInfoList = fun(infos: ArrayList<NZIMGroupSearchInfo>): UTSArray<ZIMGroupSearchInfo> {
    val list: UTSArray<ZIMGroupSearchInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMGroupSearchInfo(groupInfo = mZIMGroupInfo(info.groupInfo), userList = mZIMGroupMemberInfoList(info.userList)))
            i++
        }
    }
    return list
}
val mZIMCallUserInfoList = fun(infos: ArrayList<NZIMCallUserInfo>): UTSArray<ZIMCallUserInfo> {
    val list: UTSArray<ZIMCallUserInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMCallUserInfo(userID = info.userID, state = info.state.value(), extendedData = info.extendedData))
            i++
        }
    }
    return list
}
val mZIMCallInfoList = fun(infos: ArrayList<NZIMCallInfo>): UTSArray<ZIMCallInfo> {
    val list: UTSArray<ZIMCallInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMCallInfo(callID = info.callID, caller = info.caller, mode = info.mode.value(), state = info.state.value(), extendedData = info.extendedData, createTime = info.createTime, endTime = info.endTime, callUserList = mZIMCallUserInfoList(info.callUserList)))
            i++
        }
    }
    return list
}
val mZIMFriendInfo = fun(info: NZIMFriendInfo): ZIMFriendInfo {
    return ZIMFriendInfo(userID = info.userID, userName = info.userName, userAvatarUrl = info.userAvatarUrl, wording = info.wording, createTime = info.createTime, friendAlias = info.friendAlias, friendAttributes = mMap(info.friendAttributes))
}
val mZIMFriendInfoList = fun(infos: ArrayList<NZIMFriendInfo>): UTSArray<ZIMFriendInfo> {
    val list: UTSArray<ZIMFriendInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMFriendInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val mZIMFriendRelationInfoList = fun(infos: ArrayList<NZIMFriendRelationInfo>): UTSArray<ZIMFriendRelationInfo> {
    val list: UTSArray<ZIMFriendRelationInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            val info = infos.get(i as Int)
            list.push(ZIMFriendRelationInfo(userID = info.userID, type = info.type.value()))
            i++
        }
    }
    return list
}
val mZIMFriendApplicationInfo = fun(info: NZIMFriendApplicationInfo): ZIMFriendApplicationInfo {
    return ZIMFriendApplicationInfo(applyUser = mZIMUserInfo(info.applyUser), wording = info.wording, createTime = info.createTime, updateTime = info.updateTime, type = info.type.value(), state = info.type.value())
}
val mZIMFriendApplicationInfoList = fun(infos: ArrayList<NZIMFriendApplicationInfo>): UTSArray<ZIMFriendApplicationInfo> {
    val list: UTSArray<ZIMFriendApplicationInfo> = _uA()
    run {
        var i: Number = 0
        while(i < infos.size){
            list.push(mZIMFriendApplicationInfo(infos.get(i as Int)))
            i++
        }
    }
    return list
}
val isSucc = fun(errorInfo: NZIMError, reject: (err: Any) -> Unit): Boolean {
    val code = errorInfo.code.value() as Number
    if (code != 0) {
        reject(UniError("zim-apicall-error", code, errorInfo.message))
        return false
    }
    return true
}
open class ZIM : IZIM, IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIM", "uni_modules/zego-zim-uts/utssdk/app-android/index.uts", 298, 14)
    }
    private var _zim: NZIM? = null
    private var _event: ZIMEventHandlerImpl? = null
    open fun initZIM(zim: NZIM) {
        this._zim = zim
        this._event = ZIMEventHandlerImpl()
        this._zim!!.setEventHandler(this._event!!)
    }
    private var NoInitErr = UniError("zim-apicall-error", 1, "No instance.")
    private var nextMessageMap = Map<String, NZIMMessage>()
    private var nextConversationMap = Map<String, NZIMConversation>()
    private fun putNextMessage(msgObj: NZIMMessage): String {
        val key = msgObj.getLocalMessageID().toString()
        this.nextMessageMap.set(key, msgObj)
        return key
    }
    private fun putNextConversation(convObj: NZIMConversation): String {
        val key = convObj.type.value().toString() + convObj.conversationID
        this.nextConversationMap.set(key, convObj)
        return key
    }
    override fun destroy(): Unit {
        this.nextMessageMap.clear()
        this.nextConversationMap.clear()
        this._event = null
        if (this._zim != null) {
            this._zim!!.destroy()
            this._zim = null
        }
    }
    override fun uploadLog(): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMLogUploadedCallback {
                override fun onLogUploaded(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.uploadLog(callback as NZIMLogUploadedCallback)
        }
        )
    }
    override fun queryLocalFileCache(config: ZIMFileCacheQueryConfig): UTSPromise<ZIMFileCacheQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFileCacheQueryConfig()
            _config.endTime = config.endTime.toLong()
            val callback = object : NZIMFileCacheQueriedCallback {
                override fun onFileCacheQueried(info: NZIMFileCacheInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFileCacheQueriedResult(totalFileSize = info.totalFileSize))
                    }
                }
            }
            this._zim!!.queryLocalFileCache(_config, callback as NZIMFileCacheQueriedCallback)
        }
        )
    }
    override fun clearLocalFileCache(config: ZIMFileCacheClearConfig): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFileCacheClearConfig()
            _config.endTime = config.endTime.toLong()
            val callback = object : NZIMFileCacheClearedCallback {
                override fun onFileCacheCleared(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.clearLocalFileCache(_config, callback as NZIMFileCacheClearedCallback)
        }
        )
    }
    override fun login(userID: String, config: ZIMLoginConfig): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMLoginConfig()
            _config.userName = config.userName ?: ""
            _config.customStatus = config.customStatus ?: ""
            _config.token = config.token ?: ""
            _config.isOfflineLogin = config.isOfflineLogin ?: false
            val callback = object : NZIMLoggedInCallback {
                override fun onLoggedIn(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.login(userID, _config, callback as NZIMLoggedInCallback)
        }
        )
    }
    override fun logout(): Unit {
        this.nextMessageMap.clear()
        this.nextConversationMap.clear()
        if (this._zim != null) {
            this._zim!!.logout()
        }
    }
    override fun renewToken(token: String): UTSPromise<ZIMTokenRenewedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMTokenRenewedCallback {
                override fun onTokenRenewed(token: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMTokenRenewedResult(token = token))
                    }
                }
            }
            this._zim!!.renewToken(token, callback as NZIMTokenRenewedCallback)
        }
        )
    }
    override fun updateUserName(userName: String): UTSPromise<ZIMUserNameUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUserNameUpdatedCallback {
                override fun onUserNameUpdated(userName: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUserNameUpdatedResult(userName = userName))
                    }
                }
            }
            this._zim!!.updateUserName(userName, callback as NZIMUserNameUpdatedCallback)
        }
        )
    }
    override fun updateUserAvatarUrl(userAvatarUrl: String): UTSPromise<ZIMUserAvatarUrlUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUserAvatarUrlUpdatedCallback {
                override fun onUserAvatarUrlUpdated(userAvatarUrl: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUserAvatarUrlUpdatedResult(userAvatarUrl = userAvatarUrl))
                    }
                }
            }
            this._zim!!.updateUserAvatarUrl(userAvatarUrl, callback as NZIMUserAvatarUrlUpdatedCallback)
        }
        )
    }
    override fun updateUserExtendedData(extendedData: String): UTSPromise<ZIMUserExtendedDataUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUserExtendedDataUpdatedCallback {
                override fun onUserExtendedDataUpdated(extendedData: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUserExtendedDataUpdatedResult(extendedData = extendedData))
                    }
                }
            }
            this._zim!!.updateUserExtendedData(extendedData, callback as NZIMUserExtendedDataUpdatedCallback)
        }
        )
    }
    override fun updateUserCustomStatus(customStatus: String): UTSPromise<ZIMUserCustomStatusUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUserCustomStatusUpdatedCallback {
                override fun onUserCustomStatusUpdated(customStatus: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUserCustomStatusUpdatedResult(customStatus = customStatus))
                    }
                }
            }
            this._zim!!.updateUserCustomStatus(customStatus, callback as NZIMUserCustomStatusUpdatedCallback)
        }
        )
    }
    override fun updateUserOfflinePushRule(offlinePushRule: ZIMUserOfflinePushRule): UTSPromise<ZIMUserOfflinePushRuleUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMUserOfflinePushRule()
            _config.onlinePlatforms = offlinePushRule.onlinePlatforms as ArrayList<Int>
            _config.notToReceiveOfflinePushPlatforms = offlinePushRule.notToReceiveOfflinePushPlatforms as ArrayList<Int>
            val callback = object : NZIMUserOfflinePushRuleUpdatedCallback {
                override fun onUserOfflinePushRuleInfoUpdated(info: NZIMUserOfflinePushRule, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUserOfflinePushRuleUpdatedResult(offlinePushRule = mZIMUserOfflinePushRule(info)))
                    }
                }
            }
            this._zim!!.updateUserOfflinePushRule(_config, callback as NZIMUserOfflinePushRuleUpdatedCallback)
        }
        )
    }
    override fun querySelfUserInfo(): UTSPromise<ZIMSelfUserInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMSelfUserInfoQueriedCallback {
                override fun onSelfUserInfoQueried(info: NZIMSelfUserInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMSelfUserInfoQueriedResult(selfUserInfo = ZIMSelfUserInfo(userRule = ZIMUserRule(offlinePushRule = mZIMUserOfflinePushRule(info.userRule.offlinePushRule)), userStatus = mZIMUserStatus(info.userStatus), userFullInfo = mZIMUserFullInfo(info.userFullInfo))))
                    }
                }
            }
            this._zim!!.querySelfUserInfo(callback as NZIMSelfUserInfoQueriedCallback)
        }
        )
    }
    override fun queryUsersInfo(userIDs: UTSArray<String>, config: ZIMUsersInfoQueryConfig): UTSPromise<ZIMUsersInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMUsersInfoQueryConfig()
            _config.isQueryFromServer = config.isQueryFromServer ?: false
            val callback = object : NZIMUsersInfoQueriedCallback {
                override fun onUsersInfoQueried(infos: ArrayList<NZIMUserFullInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUsersInfoQueriedResult(userList = mZIMUserFullInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.queryUsersInfo(userIDs, _config, callback as NZIMUsersInfoQueriedCallback)
        }
        )
    }
    override fun subscribeUsersStatus(userIDs: UTSArray<String>, config: ZIMUserStatusSubscribeConfig): UTSPromise<ZIMUsersStatusSubscribedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMUserStatusSubscribeConfig()
            _config.subscriptionDuration = config.subscriptionDuration as Int
            val callback = object : NZIMUsersStatusSubscribedCallback {
                override fun onUsersStatusSubscribed(infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUsersStatusSubscribedResult(errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.subscribeUsersStatus(userIDs, _config, callback as NZIMUsersStatusSubscribedCallback)
        }
        )
    }
    override fun unsubscribeUsersStatus(userIDs: UTSArray<String>): UTSPromise<ZIMUsersStatusUnsubscribedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUsersStatusUnsubscribedCallback {
                override fun onUsersStatusUnsubscribed(infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUsersStatusUnsubscribedResult(errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.unsubscribeUsersStatus(userIDs, callback as NZIMUsersStatusUnsubscribedCallback)
        }
        )
    }
    override fun queryUsersStatus(userIDs: UTSArray<String>): UTSPromise<ZIMUsersStatusQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMUsersStatusQueriedCallback {
                override fun onUsersStatusQueried(userList: ArrayList<NZIMUserStatus>, infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMUsersStatusQueriedResult(userStatusList = mZIMUserStatusList(userList), errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryUsersStatus(userIDs, callback as NZIMUsersStatusQueriedCallback)
        }
        )
    }
    override fun querySubscribedUserStatusList(config: ZIMSubscribedUserStatusQueryConfig): UTSPromise<ZIMSubscribedUserStatusListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMSubscribedUserStatusQueryConfig()
            if (config.userIDs != null) {
                _config.userIDs = config.userIDs!!
            }
            val callback = object : NZIMSubscribedUserStatusListQueriedCallback {
                override fun onSubscribedUserStatusListQueried(infos: ArrayList<NZIMUserStatusSubscription>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMSubscribedUserStatusListQueriedResult(userStatusSubscriptionList = mZIMUserStatusSubscriptionList(infos)))
                    }
                }
            }
            this._zim!!.querySubscribedUserStatusList(_config, callback as NZIMSubscribedUserStatusListQueriedCallback)
        }
        )
    }
    override fun queryConversation(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationQueriedCallback {
                override fun onConversationQueried(info: NZIMConversation, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationQueriedResult(conversation = mZIMConversation(info)))
                    }
                }
            }
            this._zim!!.queryConversation(conversationID, _type, callback as NZIMConversationQueriedCallback)
        }
        )
    }
    override fun queryConversationList(config: ZIMConversationQueryConfig, option: ZIMConversationFilterOption?): UTSPromise<ZIMConversationListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMConversationQueryConfig()
            _config.count = config.count as Int
            if (config.nextConversation != null) {
                _config.nextConversation = this.nextConversationMap.get(config.nextConversation!!)
            }
            val _option = NZIMConversationFilterOption()
            if (option != null) {
                _option.isOnlyUnreadConversation = option!!.isOnlyUnreadConversation ?: false
                _option.marks = (option!!.marks ?: _uA()) as ArrayList<Int>
                _option.conversationTypes = oZIMConversationTypeList(option!!.conversationTypes ?: _uA())
                _option.pinnedFilter = NZIMConversationPinnedFilter.getZIMConversationPinnedFilter((option!!.pinnedFilter ?: 0).toInt())
            }
            val that = this
            val callback = object : NZIMConversationListQueriedCallback {
                override fun onConversationListQueried(infos: ArrayList<NZIMConversation>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val len = infos.size
                        if (len > 0) {
                            that.putNextConversation(infos[len - 1])
                        }
                        resolve(ZIMConversationListQueriedResult(conversationList = mZIMConversationList(infos)))
                    }
                }
            }
            this._zim!!.queryConversationList(_config, _option, callback as NZIMConversationListQueriedCallback)
        }
        )
    }
    override fun queryConversationPinnedList(config: ZIMConversationQueryConfig): UTSPromise<ZIMConversationPinnedListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMConversationQueryConfig()
            _config.count = config.count as Int
            if (config.nextConversation != null) {
                _config.nextConversation = this.nextConversationMap.get(config.nextConversation!!)
            }
            val that = this
            val callback = object : NZIMConversationPinnedListQueriedCallback {
                override fun onConversationPinnedListQueried(infos: ArrayList<NZIMConversation>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val len = infos.size
                        if (len > 0) {
                            that.putNextConversation(infos[len - 1])
                        }
                        resolve(ZIMConversationPinnedListQueriedResult(conversationList = mZIMConversationList(infos)))
                    }
                }
            }
            this._zim!!.queryConversationPinnedList(_config, callback as NZIMConversationPinnedListQueriedCallback)
        }
        )
    }
    override fun queryConversationTotalUnreadMessageCount(config: ZIMConversationTotalUnreadMessageCountQueryConfig): UTSPromise<ZIMConversationTotalUnreadMessageCountQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMConversationTotalUnreadMessageCountQueryConfig()
            _config.marks = (config.marks ?: _uA()) as ArrayList<Int>
            _config.conversationTypes = oZIMConversationTypeList(config.conversationTypes ?: _uA())
            val callback = object : NZIMConversationTotalUnreadMessageCountQueriedCallback {
                override fun onConversationTotalUnreadMessageCountQueried(count: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationTotalUnreadMessageCountQueriedResult(unreadMessageCount = count as Number))
                    }
                }
            }
            this._zim!!.queryConversationTotalUnreadMessageCount(_config, callback as NZIMConversationTotalUnreadMessageCountQueriedCallback)
        }
        )
    }
    override fun deleteConversation(conversationID: String, conversationType: ZIMConversationType, config: ZIMConversationDeleteConfig): UTSPromise<ZIMConversationDeletedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val _config = NZIMConversationDeleteConfig()
            _config.isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation ?: true
            val callback = object : NZIMConversationDeletedCallback {
                override fun onConversationDeleted(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationDeletedResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.deleteConversation(conversationID, _type, _config, callback as NZIMConversationDeletedCallback)
        }
        )
    }
    override fun deleteAllConversations(config: ZIMConversationDeleteConfig): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMConversationDeleteConfig()
            _config.isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation ?: true
            val callback = object : NZIMConversationsAllDeletedCallback {
                override fun onConversationsAllDeleted(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.deleteAllConversations(_config, callback as NZIMConversationsAllDeletedCallback)
        }
        )
    }
    override fun deleteAllConversationMessages(config: ZIMMessageDeleteConfig): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageDeleteConfig()
            _config.isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage ?: true
            val callback = object : NZIMConversationMessagesAllDeletedCallback {
                override fun onConversationMessagesAllDeleted(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.deleteAllConversationMessages(_config, callback as NZIMConversationMessagesAllDeletedCallback)
        }
        )
    }
    override fun clearConversationUnreadMessageCount(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationUnreadMessageCountClearedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationUnreadMessageCountClearedCallback {
                override fun onConversationUnreadMessageCountCleared(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationUnreadMessageCountClearedResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.clearConversationUnreadMessageCount(conversationID, _type, callback as NZIMConversationUnreadMessageCountClearedCallback)
        }
        )
    }
    override fun clearConversationTotalUnreadMessageCount(): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMConversationTotalUnreadMessageCountClearedCallback {
                override fun onConversationTotalUnreadMessageCountCleared(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.clearConversationTotalUnreadMessageCount(callback as NZIMConversationTotalUnreadMessageCountClearedCallback)
        }
        )
    }
    override fun updateConversationPinnedState(isPinned: Boolean, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationPinnedStateUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationPinnedStateUpdatedCallback {
                override fun onConversationPinnedStateUpdated(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationPinnedStateUpdatedResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.updateConversationPinnedState(isPinned, conversationID, _type, callback as NZIMConversationPinnedStateUpdatedCallback)
        }
        )
    }
    override fun setConversationDraft(draft: String, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationDraftSetResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationDraftSetCallback {
                override fun onConversationDraftSet(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationDraftSetResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.setConversationDraft(draft, conversationID, _type, callback as NZIMConversationDraftSetCallback)
        }
        )
    }
    override fun setConversationMark(markType: Number, enable: Boolean, conversationInfos: UTSArray<ZIMConversationBaseInfo>): UTSPromise<ZIMConversationMarkSetResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMConversationMarkSetCallback {
                override fun onConversationMarkSet(infos: ArrayList<NZIMConversationBaseInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationMarkSetResult(failedConversationInfos = mZIMConversationBaseInfoList(infos)))
                    }
                }
            }
            this._zim!!.setConversationMark(markType as Int, enable, oZIMConversationBaseInfoList(conversationInfos), callback as NZIMConversationMarkSetCallback)
        }
        )
    }
    override fun setConversationNotificationStatus(status: ZIMConversationNotificationStatus, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationNotificationStatusSetResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _status = NZIMConversationNotificationStatus.getZIMConversationNotificationStatus(status.toInt())
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationNotificationStatusSetCallback {
                override fun onConversationNotificationStatusSet(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationNotificationStatusSetResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.setConversationNotificationStatus(_status, conversationID, _type, callback as NZIMConversationNotificationStatusSetCallback)
        }
        )
    }
    override fun sendMessage(message: ZIMMessage, toConversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSendConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            this._zim!!.sendMessage(oZIMMessage(message, true), toConversationID, NZIMConversationType.getZIMConversationType(conversationType.toInt()), oZIMMessageSendConfig(config), ZIMMessageSentFullCallbackImpl(fun(data: ZIMMessage){
                return resolve(ZIMMessageSentResult(message = data))
            }
            , reject, notification))
        }
        )
    }
    override fun replyMessage(message: ZIMMessage, toOriginalMessage: ZIMMessage, config: ZIMMessageSendConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            this._zim!!.replyMessage(oZIMMessage(message, true), oZIMMessage(toOriginalMessage, false), oZIMMessageSendConfig(config), ZIMMessageSentFullCallbackImpl(fun(data: ZIMMessage){
                return resolve(ZIMMessageSentResult(message = data))
            }
            , reject, notification))
        }
        )
    }
    override fun editMessage(message: ZIMMessage, config: ZIMMessageEditConfig, notification: ZIMMessageSendNotification?): UTSPromise<ZIMMessageEditedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageEditConfig()
            this._zim!!.editMessage(oZIMMessage(message, false), _config, ZIMMessageSentFullCallbackImpl(fun(data: ZIMMessage){
                return resolve(ZIMMessageEditedResult(message = data))
            }
            , reject, notification))
        }
        )
    }
    override fun cancelSendingMessage(message: ZIMMessage, config: ZIMSendingMessageCancelConfig): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMSendingMessageCancelConfig()
            val callback = object : NZIMSendingMessageCancelledCallback {
                override fun onSendingMessageCancelled(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.cancelSendingMessage(oZIMMessage(message, false), _config, callback as NZIMSendingMessageCancelledCallback)
        }
        )
    }
    override fun downloadMediaFile(message: ZIMMessage, fileType: ZIMMediaFileType, config: ZIMMediaDownloadConfig, progress: ZIMMediaDownloadingProgress): UTSPromise<ZIMMediaDownloadedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMMediaFileType.getZIMMediaFileType(fileType.toInt())
            val _config = NZIMMediaDownloadConfig()
            _config.messageInfoIndex = (config.messageInfoIndex ?: 0) as Int
            val callback = object : NZIMMediaDownloadedCallback {
                override fun onMediaDownloaded(info: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMediaDownloadedResult(message = mZIMMessage(info)))
                    }
                }
                override fun onMediaDownloadingProgress(info: NZIMMessage, currentFileSize: Long, totalFileSize: Long): Unit {
                    progress(mZIMMessage(info), currentFileSize, totalFileSize)
                }
            }
            this._zim!!.downloadMediaFile(oZIMMessage(message, false), _type, _config, callback as NZIMMediaDownloadedCallback)
        }
        )
    }
    override fun importLocalMessages(folderPath: String, config: ZIMMessageImportConfig, progress: ZIMMessageImportingProgress): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageImportConfig()
            val callback = object : NZIMMessageImportedCallback {
                override fun onMessageImported(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
                override fun onMessageImportingProgress(currentMessageCount: Long, totalMessageCount: Long): Unit {
                    progress(currentMessageCount, totalMessageCount)
                }
            }
            this._zim!!.importLocalMessages(folderPath, _config, callback as NZIMMessageImportedCallback)
        }
        )
    }
    override fun exportLocalMessages(folderPath: String, config: ZIMMessageExportConfig, progress: ZIMMessageExportingProgress): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageExportConfig()
            val callback = object : NZIMMessageExportedCallback {
                override fun onMessageExported(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
                override fun onMessageExportingProgress(currentMessageCount: Long, totalMessageCount: Long): Unit {
                    progress(currentMessageCount, totalMessageCount)
                }
            }
            this._zim!!.exportLocalMessages(folderPath, _config, callback as NZIMMessageExportedCallback)
        }
        )
    }
    override fun deleteMessages(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfig): UTSPromise<ZIMMessageDeletedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val _config = NZIMMessageDeleteConfig()
            _config.isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage ?: true
            val callback = object : NZIMMessageDeletedCallback {
                override fun onMessageDeleted(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageDeletedResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.deleteMessages(oZIMMessageList(messageList), conversationID, _type, _config, callback as NZIMMessageDeletedCallback)
        }
        )
    }
    override fun deleteAllMessage(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfig): UTSPromise<ZIMMessageDeletedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val _config = NZIMMessageDeleteConfig()
            _config.isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage ?: true
            val callback = object : NZIMMessageDeletedCallback {
                override fun onMessageDeleted(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageDeletedResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.deleteAllMessage(conversationID, _type, _config, callback as NZIMMessageDeletedCallback)
        }
        )
    }
    override fun queryHistoryMessage(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageQueryConfig): UTSPromise<ZIMMessageQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val _config = NZIMMessageQueryConfig()
            _config.count = config.count as Int
            _config.reverse = config.reverse ?: true
            if (config.nextMessage != null) {
                _config.nextMessage = this.nextMessageMap.get(config.nextMessage!!)
            }
            val that = this
            val callback = object : NZIMMessageQueriedCallback {
                override fun onMessageQueried(conversationID: String, conversationType: NZIMConversationType, infos: ArrayList<NZIMMessage>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val len = infos.size
                        if (len > 0) {
                            that.putNextMessage(infos[0])
                            that.putNextMessage(infos[len - 1])
                        }
                        resolve(ZIMMessageQueriedResult(conversationID = conversationID, conversationType = conversationType.value(), messageList = mZIMMessageList(infos)))
                    }
                }
            }
            this._zim!!.queryHistoryMessage(conversationID, _type, _config, callback as NZIMMessageQueriedCallback)
        }
        )
    }
    override fun queryMessages(messageSeqs: UTSArray<Number>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMMessageQueriedCallback {
                override fun onMessageQueried(conversationID: String, conversationType: NZIMConversationType, infos: ArrayList<NZIMMessage>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageQueriedResult(conversationID = conversationID, conversationType = conversationType.value(), messageList = mZIMMessageList(infos)))
                    }
                }
            }
            this._zim!!.queryMessages(messageSeqs as ArrayList<Long>, conversationID, _type, callback as NZIMMessageQueriedCallback)
        }
        )
    }
    override fun insertMessageToLocalDB(message: ZIMMessage, conversationID: String, conversationType: ZIMConversationType, senderUserID: String): UTSPromise<ZIMMessageInsertedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMMessageInsertedCallback {
                override fun onMessageInserted(info: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageInsertedResult(message = mZIMMessage(info)))
                    }
                }
            }
            this._zim!!.insertMessageToLocalDB(oZIMMessage(message, true), conversationID, _type, senderUserID, callback as NZIMMessageInsertedCallback)
        }
        )
    }
    override fun updateMessageLocalExtendedData(localExtendedData: String, message: ZIMMessage): UTSPromise<ZIMMessageLocalExtendedDataUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMMessageLocalExtendedDataUpdatedCallback {
                override fun onMessageExtendedDataUpdated(info: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageLocalExtendedDataUpdatedResult(message = mZIMMessage(info)))
                    }
                }
            }
            this._zim!!.updateMessageLocalExtendedData(localExtendedData, oZIMMessage(message, false), callback as NZIMMessageLocalExtendedDataUpdatedCallback)
        }
        )
    }
    override fun revokeMessage(message: ZIMMessage, config: ZIMMessageRevokeConfig): UTSPromise<ZIMMessageRevokedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageRevokeConfig()
            _config.revokeExtendedData = config.revokeExtendedData ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMMessageRevokedCallback {
                override fun onMessageRevoked(info: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageRevokedResult(message = mZIMMessage(info)))
                    }
                }
            }
            this._zim!!.revokeMessage(oZIMMessage(message, false), _config, callback as NZIMMessageRevokedCallback)
        }
        )
    }
    override fun queryCombineMessageDetail(message: ZIMMessage): UTSPromise<ZIMCombineMessageDetailQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMCombineMessageDetailQueriedCallback {
                override fun onCombineMessageDetailQueried(info: NZIMCombineMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCombineMessageDetailQueriedResult(message = mZIMMessage(info)))
                    }
                }
            }
            this._zim!!.queryCombineMessageDetail(oZIMMessage(message, false) as NZIMCombineMessage, callback as NZIMCombineMessageDetailQueriedCallback)
        }
        )
    }
    override fun pinMessage(message: ZIMMessage, isPinned: Boolean): UTSPromise<Unit> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMMessagePinnedCallback {
                override fun onMessagePinned(errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(Unit)
                    }
                }
            }
            this._zim!!.pinMessage(oZIMMessage(message, false), isPinned, callback as NZIMMessagePinnedCallback)
        }
        )
    }
    override fun queryPinnedMessageList(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMPinnedMessageListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMPinnedMessageListQueriedCallback {
                override fun onPinnedMessageListQueried(infos: ArrayList<NZIMMessage>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMPinnedMessageListQueriedResult(messageList = mZIMMessageList(infos)))
                    }
                }
            }
            this._zim!!.queryPinnedMessageList(conversationID, _type, callback as NZIMPinnedMessageListQueriedCallback)
        }
        )
    }
    override fun sendConversationMessageReceiptRead(conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMConversationMessageReceiptReadSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMConversationMessageReceiptReadSentCallback {
                override fun onConversationMessageReceiptReadSent(conversationID: String, conversationType: NZIMConversationType, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationMessageReceiptReadSentResult(conversationID = conversationID, conversationType = conversationType.value()))
                    }
                }
            }
            this._zim!!.sendConversationMessageReceiptRead(conversationID, _type, callback as NZIMConversationMessageReceiptReadSentCallback)
        }
        )
    }
    override fun sendMessageReceiptsRead(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageReceiptsReadSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMMessageReceiptsReadSentCallback {
                override fun onMessageReceiptsReadSent(conversationID: String, conversationType: NZIMConversationType, errorMessageIDs: ArrayList<Long>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageReceiptsReadSentResult(conversationID = conversationID, conversationType = conversationType.value(), errorMessageIDs = mStringArray(errorMessageIDs)))
                    }
                }
            }
            this._zim!!.sendMessageReceiptsRead(oZIMMessageList(messageList), conversationID, _type, callback as NZIMMessageReceiptsReadSentCallback)
        }
        )
    }
    override fun queryMessageReceiptsInfo(messageList: UTSArray<ZIMMessage>, conversationID: String, conversationType: ZIMConversationType): UTSPromise<ZIMMessageReceiptsInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val callback = object : NZIMMessageReceiptsInfoQueriedCallback {
                override fun onMessageReceiptsInfoQueried(infos: ArrayList<NZIMMessageReceiptInfo>, errorMessageIDs: ArrayList<Long>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageReceiptsInfoQueriedResult(infos = mZIMMessageReceiptInfoList(infos), errorMessageIDs = mStringArray(errorMessageIDs)))
                    }
                }
            }
            this._zim!!.queryMessageReceiptsInfo(oZIMMessageList(messageList), conversationID, _type, callback as NZIMMessageReceiptsInfoQueriedCallback)
        }
        )
    }
    override fun queryGroupMessageReceiptReadMemberList(message: ZIMMessage, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfig): UTSPromise<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMessageReceiptMemberQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupMessageReceiptMemberListQueriedCallback {
                override fun onGroupMessageReceiptMemberListQueried(groupID: String, infos: ArrayList<NZIMGroupMemberInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMessageReceiptMemberListQueriedResult(groupID = groupID, nextFlag = nextFlag as Number, userList = mZIMGroupMemberInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupMessageReceiptReadMemberList(oZIMMessage(message, false), groupID, _config, callback as NZIMGroupMessageReceiptMemberListQueriedCallback)
        }
        )
    }
    override fun queryGroupMessageReceiptUnreadMemberList(message: ZIMMessage, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfig): UTSPromise<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMessageReceiptMemberQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupMessageReceiptMemberListQueriedCallback {
                override fun onGroupMessageReceiptMemberListQueried(groupID: String, infos: ArrayList<NZIMGroupMemberInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMessageReceiptMemberListQueriedResult(groupID = groupID, nextFlag = nextFlag as Number, userList = mZIMGroupMemberInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupMessageReceiptUnreadMemberList(oZIMMessage(message, false), groupID, _config, callback as NZIMGroupMessageReceiptMemberListQueriedCallback)
        }
        )
    }
    override fun addMessageReaction(reactionType: String, message: ZIMMessage): UTSPromise<ZIMMessageReactionAddedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMMessageReactionAddedCallback {
                override fun onMessageReactionAdded(info: NZIMMessageReaction, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageReactionAddedResult(reaction = mZIMMessageReaction(info)))
                    }
                }
            }
            this._zim!!.addMessageReaction(reactionType, oZIMMessage(message, false), callback as NZIMMessageReactionAddedCallback)
        }
        )
    }
    override fun deleteMessageReaction(reactionType: String, message: ZIMMessage): UTSPromise<ZIMMessageReactionDeletedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMMessageReactionDeletedCallback {
                override fun onMessageReactionDeleted(info: NZIMMessageReaction, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageReactionDeletedResult(reaction = mZIMMessageReaction(info)))
                    }
                }
            }
            this._zim!!.deleteMessageReaction(reactionType, oZIMMessage(message, false), callback as NZIMMessageReactionDeletedCallback)
        }
        )
    }
    override fun queryMessageReactionUserList(message: ZIMMessage, config: ZIMMessageReactionUserQueryConfig): UTSPromise<ZIMMessageReactionUserListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageReactionUserQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0).toLong()
            _config.reactionType = config.reactionType ?: ""
            val callback = object : NZIMMessageReactionUserListQueriedCallback {
                override fun onMessageReactionUserListQueried(info: NZIMMessage, infos: ArrayList<NZIMMessageReactionUserInfo>, reactionType: String, nextFlag: Long, totalCount: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMMessageReactionUserListQueriedResult(message = mZIMMessage(info), reactionType = reactionType, nextFlag = nextFlag as Number, totalCount = totalCount as Number, userList = mZIMMessageReactionUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryMessageReactionUserList(oZIMMessage(message, false), _config, callback as NZIMMessageReactionUserListQueriedCallback)
        }
        )
    }
    override fun queryMessageRepliedList(message: ZIMMessage, config: ZIMMessageRepliedListQueryConfig): UTSPromise<ZIMMessageRepliedListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMMessageRepliedListQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0).toLong()
            val callback = object : NZIMMessageRepliedListQueriedCallback {
                override fun onMessageRepliedListQueried(infos: ArrayList<NZIMMessage>, nextFlag: Long, info: NZIMMessageRootRepliedInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val _info = ZIMMessageRootRepliedInfo(state = info.state.value(), senderUserID = info.senderUserID, repliedCount = info.repliedCount, sentTime = info.sentTime)
                        if (info.message != null) {
                            _info.message = mZIMMessage(info.message!!)
                        }
                        resolve(ZIMMessageRepliedListQueriedResult(nextFlag = nextFlag as Number, rootRepliedInfo = _info, messageList = mZIMMessageList(infos)))
                    }
                }
            }
            this._zim!!.queryMessageRepliedList(oZIMMessage(message, false), _config, callback as NZIMMessageRepliedListQueriedCallback)
        }
        )
    }
    override fun createRoom(roomInfo: ZIMRoomInfo, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomCreatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomCreatedCallback {
                override fun onRoomCreated(info: NZIMRoomFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomCreatedResult(roomInfo = mZIMRoomFullInfo(info)))
                    }
                }
            }
            this._zim!!.createRoom(oZIMRoomInfo(roomInfo), oZIMRoomAdvancedConfig(config), callback as NZIMRoomCreatedCallback)
        }
        )
    }
    override fun enterRoom(roomInfo: ZIMRoomInfo, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomEnteredResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomEnteredCallback {
                override fun onRoomEntered(info: NZIMRoomFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomEnteredResult(roomInfo = mZIMRoomFullInfo(info)))
                    }
                }
            }
            this._zim!!.enterRoom(oZIMRoomInfo(roomInfo), oZIMRoomAdvancedConfig(config), callback as NZIMRoomEnteredCallback)
        }
        )
    }
    override fun switchRoom(fromRoomID: String, toRoomInfo: ZIMRoomInfo, isCreateWhenRoomNotExisted: Boolean, config: ZIMRoomAdvancedConfig?): UTSPromise<ZIMRoomSwitchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomSwitchedCallback {
                override fun onRoomSwitched(info: NZIMRoomFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomSwitchedResult(roomInfo = mZIMRoomFullInfo(info)))
                    }
                }
            }
            this._zim!!.switchRoom(fromRoomID, oZIMRoomInfo(toRoomInfo), isCreateWhenRoomNotExisted, oZIMRoomAdvancedConfig(config), callback as NZIMRoomSwitchedCallback)
        }
        )
    }
    override fun joinRoom(roomID: String): UTSPromise<ZIMRoomJoinedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomJoinedCallback {
                override fun onRoomJoined(info: NZIMRoomFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomJoinedResult(roomInfo = mZIMRoomFullInfo(info)))
                    }
                }
            }
            this._zim!!.joinRoom(roomID, callback as NZIMRoomJoinedCallback)
        }
        )
    }
    override fun leaveRoom(roomID: String): UTSPromise<ZIMRoomLeftResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomLeftCallback {
                override fun onRoomLeft(roomID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomLeftResult(roomID = roomID))
                    }
                }
            }
            this._zim!!.leaveRoom(roomID, callback as NZIMRoomLeftCallback)
        }
        )
    }
    override fun leaveAllRoom(): UTSPromise<ZIMRoomAllLeftResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomAllLeftCallback {
                override fun onRoomAllLeft(infos: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomAllLeftResult(roomIDs = UTSArray.fromNative(infos) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.leaveAllRoom(callback as NZIMRoomAllLeftCallback)
        }
        )
    }
    override fun queryRoomMembers(userIDs: UTSArray<String>, roomID: String): UTSPromise<ZIMRoomMembersQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomMembersQueriedCallback {
                override fun onRoomMembersQueried(roomID: String, infos: ArrayList<NZIMRoomMemberInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomMembersQueriedResult(roomID = roomID, memberList = mZIMRoomMemberInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.queryRoomMembers(userIDs, roomID, callback as NZIMRoomMembersQueriedCallback)
        }
        )
    }
    override fun queryRoomMemberList(roomID: String, config: ZIMRoomMemberQueryConfig): UTSPromise<ZIMRoomMemberQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMRoomMemberQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = config.nextFlag ?: ""
            val callback = object : NZIMRoomMemberQueriedCallback {
                override fun onRoomMemberQueried(roomID: String, infos: ArrayList<NZIMUserInfo>, nextFlag: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomMemberQueriedResult(roomID = roomID, nextFlag = nextFlag, memberList = mZIMUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryRoomMemberList(roomID, _config, callback as NZIMRoomMemberQueriedCallback)
        }
        )
    }
    override fun queryRoomOnlineMemberCount(roomID: String): UTSPromise<ZIMRoomOnlineMemberCountQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomOnlineMemberCountQueriedCallback {
                override fun onRoomOnlineMemberCountQueried(roomID: String, count: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomOnlineMemberCountQueriedResult(roomID = roomID, count = count as Number))
                    }
                }
            }
            this._zim!!.queryRoomOnlineMemberCount(roomID, callback as NZIMRoomOnlineMemberCountQueriedCallback)
        }
        )
    }
    override fun setRoomAttributes(roomAttributes: UTSJSONObject, roomID: String, config: ZIMRoomAttributesSetConfig): UTSPromise<ZIMRoomAttributesOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMRoomAttributesSetConfig()
            _config.isForce = config.isForce ?: false
            _config.isUpdateOwner = config.isUpdateOwner ?: false
            _config.isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft ?: false
            val callback = object : NZIMRoomAttributesOperatedCallback {
                override fun onRoomAttributesOperated(roomID: String, infos: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomAttributesOperatedResult(roomID = roomID, errorKeys = UTSArray.fromNative(infos) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.setRoomAttributes(oMap(roomAttributes), roomID, _config, callback as NZIMRoomAttributesOperatedCallback)
        }
        )
    }
    override fun deleteRoomAttributes(keys: UTSArray<String>, roomID: String, config: ZIMRoomAttributesDeleteConfig): UTSPromise<ZIMRoomAttributesOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMRoomAttributesDeleteConfig()
            _config.isForce = config.isForce ?: false
            val callback = object : NZIMRoomAttributesOperatedCallback {
                override fun onRoomAttributesOperated(roomID: String, infos: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomAttributesOperatedResult(roomID = roomID, errorKeys = UTSArray.fromNative(infos) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.deleteRoomAttributes(keys, roomID, _config, callback as NZIMRoomAttributesOperatedCallback)
        }
        )
    }
    override fun beginRoomAttributesBatchOperation(roomID: String, config: ZIMRoomAttributesBatchOperationConfig): Unit {
        if (this._zim == null) {
            return
        }
        val _config = NZIMRoomAttributesBatchOperationConfig()
        _config.isForce = config.isForce ?: false
        _config.isUpdateOwner = config.isUpdateOwner ?: false
        _config.isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft ?: false
        this._zim!!.beginRoomAttributesBatchOperation(roomID, _config)
    }
    override fun endRoomAttributesBatchOperation(roomID: String): UTSPromise<ZIMRoomAttributesBatchOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomAttributesBatchOperatedCallback {
                override fun onRoomAttributesBatchOperated(roomID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomAttributesBatchOperatedResult(roomID = roomID))
                    }
                }
            }
            this._zim!!.endRoomAttributesBatchOperation(roomID, callback as NZIMRoomAttributesBatchOperatedCallback)
        }
        )
    }
    override fun queryRoomAllAttributes(roomID: String): UTSPromise<ZIMRoomAttributesQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomAttributesQueriedCallback {
                override fun onRoomAttributesQueried(roomID: String, roomAttributes: HashMap<String, String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomAttributesQueriedResult(roomID = roomID, roomAttributes = mMap(roomAttributes)))
                    }
                }
            }
            this._zim!!.queryRoomAllAttributes(roomID, callback as NZIMRoomAttributesQueriedCallback)
        }
        )
    }
    override fun setRoomMembersAttributes(attributes: UTSJSONObject, userIDs: UTSArray<String>, roomID: String, config: ZIMRoomMemberAttributesSetConfig): UTSPromise<ZIMRoomMembersAttributesOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMRoomMemberAttributesSetConfig()
            _config.isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft ?: false
            val callback = object : NZIMRoomMembersAttributesOperatedCallback {
                override fun onRoomMembersAttributesOperated(roomID: String, infos: ArrayList<NZIMRoomMemberAttributesOperatedInfo>, errorUserList: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomMembersAttributesOperatedResult(roomID = roomID, infos = mZIMRoomMemberAttributesOperatedInfoList(infos), errorUserList = UTSArray.fromNative(errorUserList) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.setRoomMembersAttributes(oMap(attributes), userIDs, roomID, _config, callback as NZIMRoomMembersAttributesOperatedCallback)
        }
        )
    }
    override fun queryRoomMembersAttributes(userIDs: UTSArray<String>, roomID: String): UTSPromise<ZIMRoomMembersAttributesQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMRoomMembersAttributesQueriedCallback {
                override fun onRoomMembersAttributesQueried(roomID: String, infos: ArrayList<NZIMRoomMemberAttributesInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomMembersAttributesQueriedResult(roomID = roomID, infos = mZIMRoomMemberAttributesInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryRoomMembersAttributes(userIDs, roomID, callback as NZIMRoomMembersAttributesQueriedCallback)
        }
        )
    }
    override fun queryRoomMemberAttributesList(roomID: String, config: ZIMRoomMemberAttributesQueryConfig): UTSPromise<ZIMRoomMemberAttributesListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMRoomMemberAttributesQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = config.nextFlag ?: ""
            val callback = object : NZIMRoomMemberAttributesListQueriedCallback {
                override fun onRoomMemberAttributesListQueried(roomID: String, infos: ArrayList<NZIMRoomMemberAttributesInfo>, nextFlag: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMRoomMemberAttributesListQueriedResult(roomID = roomID, nextFlag = nextFlag, infos = mZIMRoomMemberAttributesInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryRoomMemberAttributesList(roomID, _config, callback as NZIMRoomMemberAttributesListQueriedCallback)
        }
        )
    }
    override fun createGroup(groupInfo: ZIMGroupInfo, userIDs: UTSArray<String>, config: ZIMGroupAdvancedConfig?): UTSPromise<ZIMGroupCreatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _groupInfo = NZIMGroupInfo()
            _groupInfo.groupID = groupInfo.groupID ?: ""
            _groupInfo.groupName = groupInfo.groupName ?: ""
            _groupInfo.groupAvatarUrl = groupInfo.groupAvatarUrl ?: ""
            val _config = NZIMGroupAdvancedConfig()
            if (config != null) {
                _config.groupNotice = config!!.groupNotice ?: ""
                _config.groupAttributes = oMap(config!!.groupAttributes ?: _uO())
                _config.maxMemberCount = (config!!.maxMemberCount ?: 0) as Int
                _config.joinMode = NZIMGroupJoinMode.getZIMGroupJoinMode((config!!.joinMode ?: 0).toInt())
                _config.inviteMode = NZIMGroupInviteMode.getZIMGroupInviteMode((config!!.inviteMode ?: 0).toInt())
                _config.beInviteMode = NZIMGroupBeInviteMode.getZIMGroupBeInviteMode((config!!.beInviteMode ?: 0).toInt())
            }
            val callback = object : NZIMGroupCreatedCallback {
                override fun onGroupCreated(info: NZIMGroupFullInfo, infos: ArrayList<NZIMGroupMemberInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupCreatedResult(groupInfo = mZIMGroupFullInfo(info), userList = mZIMGroupMemberInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.createGroup(_groupInfo, userIDs, _config, callback as NZIMGroupCreatedCallback)
        }
        )
    }
    override fun joinGroup(groupID: String): UTSPromise<ZIMGroupJoinedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupJoinedCallback {
                override fun onGroupJoined(info: NZIMGroupFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupJoinedResult(groupInfo = mZIMGroupFullInfo(info)))
                    }
                }
            }
            this._zim!!.joinGroup(groupID, callback as NZIMGroupJoinedCallback)
        }
        )
    }
    override fun leaveGroup(groupID: String): UTSPromise<ZIMGroupLeftResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupLeftCallback {
                override fun onGroupLeft(groupID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupLeftResult(groupID = groupID))
                    }
                }
            }
            this._zim!!.leaveGroup(groupID, callback as NZIMGroupLeftCallback)
        }
        )
    }
    override fun dismissGroup(groupID: String): UTSPromise<ZIMGroupDismissedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupDismissedCallback {
                override fun onGroupDismissed(groupID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupDismissedResult(groupID = groupID))
                    }
                }
            }
            this._zim!!.dismissGroup(groupID, callback as NZIMGroupDismissedCallback)
        }
        )
    }
    override fun queryGroupInfo(groupID: String): UTSPromise<ZIMGroupInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupInfoQueriedCallback {
                override fun onGroupInfoQueried(info: NZIMGroupFullInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupInfoQueriedResult(groupInfo = mZIMGroupFullInfo(info)))
                    }
                }
            }
            this._zim!!.queryGroupInfo(groupID, callback as NZIMGroupInfoQueriedCallback)
        }
        )
    }
    override fun queryGroupList(): UTSPromise<ZIMGroupListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupListQueriedCallback {
                override fun onGroupListQueried(infos: ArrayList<NZIMGroup>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupListQueriedResult(groupList = mZIMGroupList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupList(callback as NZIMGroupListQueriedCallback)
        }
        )
    }
    override fun updateGroupName(groupName: String, groupID: String): UTSPromise<ZIMGroupNameUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupNameUpdatedCallback {
                override fun onGroupNameUpdated(groupID: String, groupName: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupNameUpdatedResult(groupID = groupID, groupName = groupName))
                    }
                }
            }
            this._zim!!.updateGroupName(groupName, groupID, callback as NZIMGroupNameUpdatedCallback)
        }
        )
    }
    override fun updateGroupAvatarUrl(groupAvatarUrl: String, groupID: String): UTSPromise<ZIMGroupAvatarUrlUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAvatarUrlUpdatedCallback {
                override fun onGroupAvatarUrlUpdated(groupID: String, groupAvatarUrl: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAvatarUrlUpdatedResult(groupID = groupID, groupAvatarUrl = groupAvatarUrl))
                    }
                }
            }
            this._zim!!.updateGroupAvatarUrl(groupAvatarUrl, groupID, callback as NZIMGroupAvatarUrlUpdatedCallback)
        }
        )
    }
    override fun updateGroupNotice(groupNotice: String, groupID: String): UTSPromise<ZIMGroupNoticeUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupNoticeUpdatedCallback {
                override fun onGroupNoticeUpdated(groupID: String, groupNotice: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupNoticeUpdatedResult(groupID = groupID, groupNotice = groupNotice))
                    }
                }
            }
            this._zim!!.updateGroupNotice(groupNotice, groupID, callback as NZIMGroupNoticeUpdatedCallback)
        }
        )
    }
    override fun updateGroupAlias(groupAlias: String, groupID: String): UTSPromise<ZIMGroupAliasUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAliasUpdatedCallback {
                override fun onGroupAliasUpdated(groupID: String, groupAlias: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAliasUpdatedResult(groupID = groupID, groupAlias = groupAlias))
                    }
                }
            }
            this._zim!!.updateGroupAlias(groupAlias, groupID, callback as NZIMGroupAliasUpdatedCallback)
        }
        )
    }
    override fun muteGroup(isMute: Boolean, groupID: String, config: ZIMGroupMuteConfig): UTSPromise<ZIMGroupMutedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMuteConfig()
            _config.mode = NZIMGroupMuteMode.getZIMGroupMuteMode((config.mode ?: 0).toInt())
            _config.duration = (config.duration ?: 0) as Int
            _config.roles = (config.roles ?: _uA()) as ArrayList<Int>
            val callback = object : NZIMGroupMutedCallback {
                override fun onGroupMuted(groupID: String, isMute: Boolean, info: NZIMGroupMuteInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMutedResult(groupID = groupID, isMute = isMute, mutedInfo = mZIMGroupMuteInfo(info)))
                    }
                }
            }
            this._zim!!.muteGroup(isMute, groupID, _config, callback as NZIMGroupMutedCallback)
        }
        )
    }
    override fun setGroupAttributes(groupAttributes: UTSJSONObject, groupID: String): UTSPromise<ZIMGroupAttributesOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAttributesOperatedCallback {
                override fun onGroupAttributesOperated(groupID: String, errorKeys: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAttributesOperatedResult(groupID = groupID, errorKeys = UTSArray.fromNative(errorKeys) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.setGroupAttributes(oMap(groupAttributes), groupID, callback as NZIMGroupAttributesOperatedCallback)
        }
        )
    }
    override fun deleteGroupAttributes(keys: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupAttributesOperatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAttributesOperatedCallback {
                override fun onGroupAttributesOperated(groupID: String, errorKeys: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAttributesOperatedResult(groupID = groupID, errorKeys = UTSArray.fromNative(errorKeys) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.deleteGroupAttributes(keys, groupID, callback as NZIMGroupAttributesOperatedCallback)
        }
        )
    }
    override fun queryGroupAttributes(keys: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupAttributesQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAttributesQueriedCallback {
                override fun onGroupAttributesQueried(groupID: String, info: HashMap<String, String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAttributesQueriedResult(groupID = groupID, groupAttributes = mMap(info)))
                    }
                }
            }
            this._zim!!.queryGroupAttributes(keys, groupID, callback as NZIMGroupAttributesQueriedCallback)
        }
        )
    }
    override fun queryGroupAllAttributes(groupID: String): UTSPromise<ZIMGroupAttributesQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupAttributesQueriedCallback {
                override fun onGroupAttributesQueried(groupID: String, info: HashMap<String, String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupAttributesQueriedResult(groupID = groupID, groupAttributes = mMap(info)))
                    }
                }
            }
            this._zim!!.queryGroupAllAttributes(groupID, callback as NZIMGroupAttributesQueriedCallback)
        }
        )
    }
    override fun setGroupMemberRole(role: Number, forUserID: String, groupID: String): UTSPromise<ZIMGroupMemberRoleUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupMemberRoleUpdatedCallback {
                override fun onGroupMemberRoleUpdated(groupID: String, forUserID: String, role: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberRoleUpdatedResult(groupID = groupID, forUserID = forUserID, role = role as Number))
                    }
                }
            }
            this._zim!!.setGroupMemberRole(role.toInt(), forUserID, groupID, callback as NZIMGroupMemberRoleUpdatedCallback)
        }
        )
    }
    override fun setGroupMemberNickname(nickname: String, forUserID: String, groupID: String): UTSPromise<ZIMGroupMemberNicknameUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupMemberNicknameUpdatedCallback {
                override fun onGroupMemberNicknameUpdated(groupID: String, forUserID: String, nickname: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberNicknameUpdatedResult(groupID = groupID, forUserID = forUserID, nickname = nickname))
                    }
                }
            }
            this._zim!!.setGroupMemberNickname(nickname, forUserID, groupID, callback as NZIMGroupMemberNicknameUpdatedCallback)
        }
        )
    }
    override fun transferGroupOwner(toUserID: String, groupID: String): UTSPromise<ZIMGroupOwnerTransferredResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupOwnerTransferredCallback {
                override fun onGroupOwnerTransferred(groupID: String, toUserID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupOwnerTransferredResult(groupID = groupID, toUserID = toUserID))
                    }
                }
            }
            this._zim!!.transferGroupOwner(toUserID, groupID, callback as NZIMGroupOwnerTransferredCallback)
        }
        )
    }
    override fun inviteUsersIntoGroup(userIDs: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupUsersInvitedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupUsersInvitedCallback {
                override fun onGroupUsersInvited(groupID: String, infos: ArrayList<NZIMGroupMemberInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupUsersInvitedResult(groupID = groupID, userList = mZIMGroupMemberInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.inviteUsersIntoGroup(userIDs, groupID, callback as NZIMGroupUsersInvitedCallback)
        }
        )
    }
    override fun kickGroupMembers(userIDs: UTSArray<String>, groupID: String): UTSPromise<ZIMGroupMemberKickedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupMemberKickedCallback {
                override fun onGroupMemberKicked(groupID: String, infos: ArrayList<String>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberKickedResult(groupID = groupID, kickedUserIDs = UTSArray.fromNative(infos) as UTSArray<String>, errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.kickGroupMembers(userIDs, groupID, callback as NZIMGroupMemberKickedCallback)
        }
        )
    }
    override fun queryGroupMemberCount(groupID: String): UTSPromise<ZIMGroupMemberCountQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupMemberCountQueriedCallback {
                override fun onGroupMemberCountQueried(groupID: String, count: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberCountQueriedResult(groupID = groupID, count = count as Number))
                    }
                }
            }
            this._zim!!.queryGroupMemberCount(groupID, callback as NZIMGroupMemberCountQueriedCallback)
        }
        )
    }
    override fun queryGroupMemberInfo(userID: String, groupID: String): UTSPromise<ZIMGroupMemberInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupMemberInfoQueriedCallback {
                override fun onGroupMemberInfoQueried(groupID: String, info: NZIMGroupMemberInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberInfoQueriedResult(groupID = groupID, userInfo = mZIMGroupMemberInfo(info)))
                    }
                }
            }
            this._zim!!.queryGroupMemberInfo(userID, groupID, callback as NZIMGroupMemberInfoQueriedCallback)
        }
        )
    }
    override fun queryGroupMemberList(groupID: String, config: ZIMGroupMemberQueryConfig): UTSPromise<ZIMGroupMemberListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMemberQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupMemberListQueriedCallback {
                override fun onGroupMemberListQueried(groupID: String, infos: ArrayList<NZIMGroupMemberInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberListQueriedResult(groupID = groupID, nextFlag = nextFlag as Number, userList = mZIMGroupMemberInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupMemberList(groupID, _config, callback as NZIMGroupMemberListQueriedCallback)
        }
        )
    }
    override fun muteGroupMembers(isMute: Boolean, userIDs: UTSArray<String>, groupID: String, config: ZIMGroupMemberMuteConfig): UTSPromise<ZIMGroupMembersMutedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMemberMuteConfig()
            _config.duration = (config.duration ?: 0) as Int
            val callback = object : NZIMGroupMembersMutedCallback {
                override fun onGroupMembersMuted(groupID: String, isMute: Boolean, duration: Int, infos: ArrayList<String>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMembersMutedResult(groupID = groupID, isMute = isMute, duration = duration as Number, mutedUserIDs = UTSArray.fromNative(infos) as UTSArray<String>, errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.muteGroupMembers(isMute, userIDs, groupID, _config, callback as NZIMGroupMembersMutedCallback)
        }
        )
    }
    override fun queryGroupMemberMutedList(groupID: String, config: ZIMGroupMemberQueryConfig): UTSPromise<ZIMGroupMemberMutedListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMemberMutedListQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0).toLong()
            val callback = object : NZIMGroupMemberMutedListQueriedCallback {
                override fun onGroupMemberListQueried(groupID: String, nextFlag: Long, infos: ArrayList<NZIMGroupMemberInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMemberMutedListQueriedResult(groupID = groupID, nextFlag = nextFlag as Number, userList = mZIMGroupMemberInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupMemberMutedList(groupID, _config, callback as NZIMGroupMemberMutedListQueriedCallback)
        }
        )
    }
    override fun updateGroupJoinMode(mode: ZIMGroupJoinMode, groupID: String): UTSPromise<ZIMGroupJoinModeUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupJoinModeUpdatedCallback {
                override fun onGroupJoinModeUpdated(groupID: String, mode: NZIMGroupJoinMode, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupJoinModeUpdatedResult(groupID = groupID, mode = mode.value()))
                    }
                }
            }
            this._zim!!.updateGroupJoinMode(NZIMGroupJoinMode.getZIMGroupJoinMode(mode.toInt()), groupID, callback as NZIMGroupJoinModeUpdatedCallback)
        }
        )
    }
    override fun updateGroupInviteMode(mode: ZIMGroupInviteMode, groupID: String): UTSPromise<ZIMGroupInviteModeUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupInviteModeUpdatedCallback {
                override fun onGroupInviteModeUpdated(groupID: String, mode: NZIMGroupInviteMode, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupInviteModeUpdatedResult(groupID = groupID, mode = mode.value()))
                    }
                }
            }
            this._zim!!.updateGroupInviteMode(NZIMGroupInviteMode.getZIMGroupInviteMode(mode.toInt()), groupID, callback as NZIMGroupInviteModeUpdatedCallback)
        }
        )
    }
    override fun updateGroupBeInviteMode(mode: ZIMGroupBeInviteMode, groupID: String): UTSPromise<ZIMGroupBeInviteModeUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMGroupBeInviteModeUpdatedCallback {
                override fun onGroupBeInviteModeUpdated(groupID: String, mode: NZIMGroupBeInviteMode, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupBeInviteModeUpdatedResult(groupID = groupID, mode = mode.value()))
                    }
                }
            }
            this._zim!!.updateGroupBeInviteMode(NZIMGroupBeInviteMode.getZIMGroupBeInviteMode(mode.toInt()), groupID, callback as NZIMGroupBeInviteModeUpdatedCallback)
        }
        )
    }
    override fun sendGroupJoinApplication(groupID: String, config: ZIMGroupJoinApplicationSendConfig): UTSPromise<ZIMGroupJoinApplicationSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupJoinApplicationSendConfig()
            _config.wording = config.wording ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupJoinApplicationSentCallback {
                override fun onGroupJoinApplicationSent(groupID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupJoinApplicationSentResult(groupID = groupID))
                    }
                }
            }
            this._zim!!.sendGroupJoinApplication(groupID, _config, callback as NZIMGroupJoinApplicationSentCallback)
        }
        )
    }
    override fun acceptGroupJoinApplication(userID: String, groupID: String, config: ZIMGroupJoinApplicationAcceptConfig): UTSPromise<ZIMGroupJoinApplicationAcceptedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupJoinApplicationAcceptConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupJoinApplicationAcceptedCallback {
                override fun onGroupJoinApplicationAccepted(groupID: String, userID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupJoinApplicationAcceptedResult(groupID = groupID, userID = userID))
                    }
                }
            }
            this._zim!!.acceptGroupJoinApplication(userID, groupID, _config, callback as NZIMGroupJoinApplicationAcceptedCallback)
        }
        )
    }
    override fun rejectGroupJoinApplication(userID: String, groupID: String, config: ZIMGroupJoinApplicationRejectConfig): UTSPromise<ZIMGroupJoinApplicationRejectedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupJoinApplicationRejectConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupJoinApplicationRejectedCallback {
                override fun onGroupJoinApplicationRejected(groupID: String, userID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupJoinApplicationRejectedResult(groupID = groupID, userID = userID))
                    }
                }
            }
            this._zim!!.rejectGroupJoinApplication(userID, groupID, _config, callback as NZIMGroupJoinApplicationRejectedCallback)
        }
        )
    }
    override fun sendGroupInviteApplications(userIDs: UTSArray<String>, groupID: String, config: ZIMGroupInviteApplicationSendConfig): UTSPromise<ZIMGroupInviteApplicationsSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupInviteApplicationSendConfig()
            _config.wording = config.wording ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupInviteApplicationsSentCallback {
                override fun onGroupInviteApplicationsSent(groupID: String, infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupInviteApplicationsSentResult(groupID = groupID, errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.sendGroupInviteApplications(userIDs, groupID, _config, callback as NZIMGroupInviteApplicationsSentCallback)
        }
        )
    }
    override fun acceptGroupInviteApplication(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationAcceptConfig): UTSPromise<ZIMGroupInviteApplicationAcceptedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupInviteApplicationAcceptConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupInviteApplicationAcceptedCallback {
                override fun onGroupInviteApplicationAccepted(info: NZIMGroupFullInfo, inviterUserID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupInviteApplicationAcceptedResult(groupInfo = mZIMGroupFullInfo(info), inviterUserID = inviterUserID))
                    }
                }
            }
            this._zim!!.acceptGroupInviteApplication(inviterUserID, groupID, _config, callback as NZIMGroupInviteApplicationAcceptedCallback)
        }
        )
    }
    override fun rejectGroupInviteApplication(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationRejectConfig): UTSPromise<ZIMGroupInviteApplicationRejectedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupInviteApplicationRejectConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMGroupInviteApplicationRejectedCallback {
                override fun onGroupInviteApplicationRejected(groupID: String, inviterUserID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupInviteApplicationRejectedResult(groupID = groupID, inviterUserID = inviterUserID))
                    }
                }
            }
            this._zim!!.rejectGroupInviteApplication(inviterUserID, groupID, _config, callback as NZIMGroupInviteApplicationRejectedCallback)
        }
        )
    }
    override fun queryGroupApplicationList(config: ZIMGroupApplicationListQueryConfig): UTSPromise<ZIMGroupApplicationListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupApplicationListQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupApplicationListQueriedCallback {
                override fun onGroupApplicationListQueried(infos: ArrayList<NZIMGroupApplicationInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupApplicationListQueriedResult(nextFlag = nextFlag as Number, applicationList = mZIMGroupApplicationInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryGroupApplicationList(_config, callback as NZIMGroupApplicationListQueriedCallback)
        }
        )
    }
    override fun callInvite(invitees: UTSArray<String>, config: ZIMCallInviteConfig): UTSPromise<ZIMCallInvitationSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallInviteConfig()
            _config.mode = NZIMCallInvitationMode.getZIMCallInvitationMode((config.mode ?: 0).toInt())
            _config.timeout = (config.timeout ?: 0) as Int
            _config.extendedData = config.extendedData ?: ""
            _config.enableNotReceivedCheck = config.enableNotReceivedCheck ?: false
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMCallInvitationSentCallback {
                override fun onCallInvitationSent(callID: String, info: NZIMCallInvitationSentInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallInvitationSentResult(callID = callID, timeout = info.timeout, errorUserList = mZIMErrorUserInfoList(info.errorUserList)))
                    }
                }
            }
            this._zim!!.callInvite(invitees, _config, callback as NZIMCallInvitationSentCallback)
        }
        )
    }
    override fun callCancel(invitees: UTSArray<String>, callID: String, config: ZIMCallCancelConfig): UTSPromise<ZIMCallCancelSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallCancelConfig()
            _config.extendedData = config.extendedData ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMCallCancelSentCallback {
                override fun onCallCancelSent(callID: String, infos: ArrayList<String>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallCancelSentResult(callID = callID, errorInvitees = UTSArray.fromNative(infos) as UTSArray<String>))
                    }
                }
            }
            this._zim!!.callCancel(invitees, callID, _config, callback as NZIMCallCancelSentCallback)
        }
        )
    }
    override fun callAccept(callID: String, config: ZIMCallAcceptConfig): UTSPromise<ZIMCallAcceptanceSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallAcceptConfig()
            _config.extendedData = config.extendedData ?: ""
            val callback = object : NZIMCallAcceptanceSentCallback {
                override fun onCallAcceptanceSent(callID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallAcceptanceSentResult(callID = callID))
                    }
                }
            }
            this._zim!!.callAccept(callID, _config, callback as NZIMCallAcceptanceSentCallback)
        }
        )
    }
    override fun callReject(callID: String, config: ZIMCallRejectConfig): UTSPromise<ZIMCallRejectionSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallRejectConfig()
            _config.extendedData = config.extendedData ?: ""
            val callback = object : NZIMCallRejectionSentCallback {
                override fun onCallRejectionSent(callID: String, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallRejectionSentResult(callID = callID))
                    }
                }
            }
            this._zim!!.callReject(callID, _config, callback as NZIMCallRejectionSentCallback)
        }
        )
    }
    override fun callingInvite(invitees: UTSArray<String>, callID: String, config: ZIMCallingInviteConfig): UTSPromise<ZIMCallingInvitationSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallingInviteConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMCallingInvitationSentCallback {
                override fun onCallingInvitationSent(callID: String, info: NZIMCallingInvitationSentInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallingInvitationSentResult(callID = callID, errorUserList = mZIMErrorUserInfoList(info.errorUserList)))
                    }
                }
            }
            this._zim!!.callingInvite(invitees, callID, _config, callback as NZIMCallingInvitationSentCallback)
        }
        )
    }
    override fun callJoin(callID: String, config: ZIMCallJoinConfig): UTSPromise<ZIMCallJoinSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallJoinConfig()
            _config.extendedData = config.extendedData ?: ""
            val callback = object : NZIMCallJoinSentCallback {
                override fun onCallJoinSent(callID: String, info: NZIMCallJoinSentInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallJoinSentResult(callID = callID, createTime = info.createTime, joinTime = info.joinTime, extendedData = info.extendedData, callUserList = mZIMCallUserInfoList(info.callUserList)))
                    }
                }
            }
            this._zim!!.callJoin(callID, _config, callback as NZIMCallJoinSentCallback)
        }
        )
    }
    override fun callQuit(callID: String, config: ZIMCallQuitConfig): UTSPromise<ZIMCallQuitSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallQuitConfig()
            _config.extendedData = config.extendedData ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMCallQuitSentCallback {
                override fun onCallQuitSent(callID: String, info: NZIMCallQuitSentInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallQuitSentResult(callID = callID, createTime = info.createTime, acceptTime = info.acceptTime, quitTime = info.quitTime))
                    }
                }
            }
            this._zim!!.callQuit(callID, _config, callback as NZIMCallQuitSentCallback)
        }
        )
    }
    override fun callEnd(callID: String, config: ZIMCallEndConfig): UTSPromise<ZIMCallEndSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallEndConfig()
            _config.extendedData = config.extendedData ?: ""
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMCallEndSentCallback {
                override fun onCallEndSent(callID: String, info: NZIMCallEndedSentInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallEndSentResult(callID = callID, createTime = info.createTime, acceptTime = info.acceptTime, endTime = info.endTime))
                    }
                }
            }
            this._zim!!.callEnd(callID, _config, callback as NZIMCallEndSentCallback)
        }
        )
    }
    override fun queryCallInvitationList(config: ZIMCallInvitationQueryConfig): UTSPromise<ZIMCallInvitationListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMCallInvitationQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0).toLong()
            val callback = object : NZIMCallInvitationListQueriedCallback {
                override fun onCallInvitationListQueried(infos: ArrayList<NZIMCallInfo>, nextFlag: Long, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMCallInvitationListQueriedResult(nextFlag = nextFlag as Number, callList = mZIMCallInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryCallInvitationList(_config, callback as NZIMCallInvitationListQueriedCallback)
        }
        )
    }
    override fun searchLocalConversations(config: ZIMConversationSearchConfig): UTSPromise<ZIMConversationsSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMConversationSearchConfig()
            _config.keywords = config.keywords ?: _uA()
            _config.senderUserIDs = config.senderUserIDs ?: _uA()
            _config.subMessageTypes = (config.subMessageTypes ?: _uA()) as ArrayList<Int>
            _config.messageTypes = oZIMMessageTypeList(config.messageTypes ?: _uA())
            _config.startTime = (config.startTime ?: 0).toLong()
            _config.endTime = (config.endTime ?: 0).toLong()
            _config.totalConversationCount = (config.totalConversationCount ?: 0) as Int
            _config.conversationMessageCount = (config.conversationMessageCount ?: 0) as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMConversationsSearchedCallback {
                override fun onConversationsSearched(infos: ArrayList<NZIMConversationSearchInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMConversationsSearchedResult(nextFlag = nextFlag as Number, conversationSearchInfoList = mZIMConversationSearchInfoList(infos)))
                    }
                }
            }
            this._zim!!.searchLocalConversations(_config, callback as NZIMConversationsSearchedCallback)
        }
        )
    }
    override fun searchLocalMessages(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSearchConfig): UTSPromise<ZIMMessagesSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _type = NZIMConversationType.getZIMConversationType(conversationType.toInt())
            val that = this
            val callback = object : NZIMMessagesSearchedCallback {
                override fun onMessagesSearched(conversationID: String, conversationType: NZIMConversationType, infos: ArrayList<NZIMMessage>, nextMessage: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val res = ZIMMessagesSearchedResult(conversationID = conversationID, conversationType = conversationType.value(), messageList = mZIMMessageList(infos))
                        if (nextMessage != null) {
                            res.nextMessage = that.putNextMessage(nextMessage!!)
                        }
                        resolve(res)
                    }
                }
            }
            this._zim!!.searchLocalMessages(conversationID, _type, oZIMMessageSearchConfig(config, this.nextMessageMap), callback as NZIMMessagesSearchedCallback)
        }
        )
    }
    override fun searchGlobalLocalMessages(config: ZIMMessageSearchConfig): UTSPromise<ZIMMessagesGlobalSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val that = this
            val callback = object : NZIMMessagesGlobalSearchedCallback {
                override fun onMessagesGlobalSearched(infos: ArrayList<NZIMMessage>, nextMessage: NZIMMessage, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        val res = ZIMMessagesGlobalSearchedResult(messageList = mZIMMessageList(infos))
                        if (nextMessage != null) {
                            res.nextMessage = that.putNextMessage(nextMessage!!)
                        }
                        resolve(res)
                    }
                }
            }
            this._zim!!.searchGlobalLocalMessages(oZIMMessageSearchConfig(config, this.nextMessageMap), callback as NZIMMessagesGlobalSearchedCallback)
        }
        )
    }
    override fun searchLocalGroups(config: ZIMGroupSearchConfig): UTSPromise<ZIMGroupsSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupSearchConfig()
            _config.keywords = config.keywords ?: _uA()
            _config.isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname ?: false
            _config.isAlsoMatchGroupMemberUserName = config.isAlsoMatchGroupMemberUserName ?: false
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupsSearchedCallback {
                override fun onGroupsSearched(infos: ArrayList<NZIMGroupSearchInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupsSearchedResult(nextFlag = nextFlag as Number, groupSearchInfoList = mZIMGroupSearchInfoList(infos)))
                    }
                }
            }
            this._zim!!.searchLocalGroups(_config, callback as NZIMGroupsSearchedCallback)
        }
        )
    }
    override fun searchLocalGroupMembers(groupID: String, config: ZIMGroupMemberSearchConfig): UTSPromise<ZIMGroupMembersSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMGroupMemberSearchConfig()
            _config.keywords = config.keywords ?: _uA()
            _config.isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname ?: false
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMGroupMembersSearchedCallback {
                override fun onGroupMembersSearched(groupID: String, infos: ArrayList<NZIMGroupMemberInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMGroupMembersSearchedResult(groupID = groupID, nextFlag = nextFlag as Number, userList = mZIMGroupMemberInfoList(infos)))
                    }
                }
            }
            this._zim!!.searchLocalGroupMembers(groupID, _config, callback as NZIMGroupMembersSearchedCallback)
        }
        )
    }
    override fun searchLocalFriends(config: ZIMFriendSearchConfig): UTSPromise<ZIMFriendsSearchedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendSearchConfig()
            _config.keywords = config.keywords ?: _uA()
            _config.isAlsoMatchFriendAlias = config.isAlsoMatchFriendAlias ?: false
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMFriendsSearchedCallback {
                override fun onFriendsSearched(infos: ArrayList<NZIMFriendInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendsSearchedResult(nextFlag = nextFlag as Number, friendInfoList = mZIMFriendInfoList(infos)))
                    }
                }
            }
            this._zim!!.searchLocalFriends(_config, callback as NZIMFriendsSearchedCallback)
        }
        )
    }
    override fun addFriend(userID: String, config: ZIMFriendAddConfig): UTSPromise<ZIMFriendAddedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendAddConfig()
            _config.wording = config.wording ?: ""
            _config.friendAlias = config.friendAlias ?: ""
            _config.friendAttributes = oMap(config.friendAttributes ?: _uO())
            val callback = object : NZIMFriendAddedCallback {
                override fun onFriendAddedCallback(info: NZIMFriendInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendAddedResult(friendInfo = mZIMFriendInfo(info)))
                    }
                }
            }
            this._zim!!.addFriend(userID, _config, callback as NZIMFriendAddedCallback)
        }
        )
    }
    override fun deleteFriends(userIDs: UTSArray<String>, config: ZIMFriendDeleteConfig): UTSPromise<ZIMFriendsDeletedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendDeleteConfig()
            _config.type = NZIMFriendDeleteType.getZIMFriendDeleteType((config.type ?: 0).toInt())
            val callback = object : NZIMFriendsDeletedCallback {
                override fun onFriendsDeletedCallback(infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendsDeletedResult(errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.deleteFriends(userIDs, _config, callback as NZIMFriendsDeletedCallback)
        }
        )
    }
    override fun checkFriendsRelation(userIDs: UTSArray<String>, config: ZIMFriendRelationCheckConfig): UTSPromise<ZIMFriendsRelationCheckedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendRelationCheckConfig()
            _config.type = NZIMFriendRelationCheckType.getZIMFriendRelationCheckType((config.type ?: 0).toInt())
            val callback = object : NZIMFriendsRelationCheckedCallback {
                override fun onFriendsChecked(infos: ArrayList<NZIMFriendRelationInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendsRelationCheckedResult(relationInfos = mZIMFriendRelationInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.checkFriendsRelation(userIDs, _config, callback as NZIMFriendsRelationCheckedCallback)
        }
        )
    }
    override fun updateFriendAlias(friendAlias: String, userID: String): UTSPromise<ZIMFriendAliasUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMFriendAliasUpdatedCallback {
                override fun onFriendAliasUpdated(info: NZIMFriendInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendAliasUpdatedResult(friendInfo = mZIMFriendInfo(info)))
                    }
                }
            }
            this._zim!!.updateFriendAlias(friendAlias, userID, callback as NZIMFriendAliasUpdatedCallback)
        }
        )
    }
    override fun updateFriendAttributes(friendAttributes: UTSJSONObject, userID: String): UTSPromise<ZIMFriendAttributesUpdatedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMFriendAttributesUpdatedCallback {
                override fun onFriendAttributesUpdated(info: NZIMFriendInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendAttributesUpdatedResult(friendInfo = mZIMFriendInfo(info)))
                    }
                }
            }
            this._zim!!.updateFriendAttributes(oMap(friendAttributes), userID, callback as NZIMFriendAttributesUpdatedCallback)
        }
        )
    }
    override fun queryFriendsInfo(userIDs: UTSArray<String>): UTSPromise<ZIMFriendsInfoQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMFriendsInfoQueriedCallback {
                override fun onFriendsInfoQueried(infos: ArrayList<NZIMFriendInfo>, errorUserList: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendsInfoQueriedResult(friendInfos = mZIMFriendInfoList(infos), errorUserList = mZIMErrorUserInfoList(errorUserList)))
                    }
                }
            }
            this._zim!!.queryFriendsInfo(userIDs, callback as NZIMFriendsInfoQueriedCallback)
        }
        )
    }
    override fun queryFriendList(config: ZIMFriendListQueryConfig): UTSPromise<ZIMFriendListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendListQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMFriendListQueriedCallback {
                override fun onFriendListQueried(infos: ArrayList<NZIMFriendInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendListQueriedResult(nextFlag = nextFlag as Number, friendList = mZIMFriendInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryFriendList(_config, callback as NZIMFriendListQueriedCallback)
        }
        )
    }
    override fun sendFriendApplication(userID: String, config: ZIMFriendApplicationSendConfig): UTSPromise<ZIMFriendApplicationSentResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendApplicationSendConfig()
            _config.wording = config.wording ?: ""
            _config.friendAlias = config.friendAlias ?: ""
            _config.friendAttributes = oMap(config.friendAttributes ?: _uO())
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMFriendApplicationSentCallback {
                override fun onFriendApplicationSentCallback(info: NZIMFriendApplicationInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendApplicationSentResult(applicationInfo = mZIMFriendApplicationInfo(info)))
                    }
                }
            }
            this._zim!!.sendFriendApplication(userID, _config, callback as NZIMFriendApplicationSentCallback)
        }
        )
    }
    override fun acceptFriendApplication(userID: String, config: ZIMFriendApplicationAcceptConfig): UTSPromise<ZIMFriendApplicationAcceptedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendApplicationAcceptConfig()
            _config.friendAlias = config.friendAlias ?: ""
            _config.friendAttributes = oMap(config.friendAttributes ?: _uO())
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMFriendApplicationAcceptedCallback {
                override fun onFriendApplicationAccepted(info: NZIMFriendInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendApplicationAcceptedResult(friendInfo = mZIMFriendInfo(info)))
                    }
                }
            }
            this._zim!!.acceptFriendApplication(userID, _config, callback as NZIMFriendApplicationAcceptedCallback)
        }
        )
    }
    override fun rejectFriendApplication(userID: String, config: ZIMFriendApplicationRejectConfig): UTSPromise<ZIMFriendApplicationRejectedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendApplicationRejectConfig()
            if (config.pushConfig != null) {
                _config.pushConfig = oZIMPushConfig(config.pushConfig!!)
            }
            val callback = object : NZIMFriendApplicationRejectedCallback {
                override fun onFriendApplicationRejected(info: NZIMUserInfo, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendApplicationRejectedResult(userInfo = mZIMUserInfo(info)))
                    }
                }
            }
            this._zim!!.rejectFriendApplication(userID, _config, callback as NZIMFriendApplicationRejectedCallback)
        }
        )
    }
    override fun queryFriendApplicationList(config: ZIMFriendApplicationListQueryConfig): UTSPromise<ZIMFriendApplicationListQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMFriendApplicationListQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMFriendApplicationListQueriedCallback {
                override fun onFriendApplicationListQueried(infos: ArrayList<NZIMFriendApplicationInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMFriendApplicationListQueriedResult(nextFlag = nextFlag as Number, applicationList = mZIMFriendApplicationInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryFriendApplicationList(_config, callback as NZIMFriendApplicationListQueriedCallback)
        }
        )
    }
    override fun addUsersToBlacklist(userIDs: UTSArray<String>): UTSPromise<ZIMBlacklistUsersAddedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMBlacklistUsersAddedCallback {
                override fun onBlacklistUsersAdded(infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMBlacklistUsersAddedResult(errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.addUsersToBlacklist(userIDs, callback as NZIMBlacklistUsersAddedCallback)
        }
        )
    }
    override fun removeUsersFromBlacklist(userIDs: UTSArray<String>): UTSPromise<ZIMBlacklistUsersRemovedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMBlacklistUsersRemovedCallback {
                override fun onBlacklistUsersRemoved(infos: ArrayList<NZIMErrorUserInfo>, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMBlacklistUsersRemovedResult(errorUserList = mZIMErrorUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.removeUsersFromBlacklist(userIDs, callback as NZIMBlacklistUsersRemovedCallback)
        }
        )
    }
    override fun checkUserIsInBlacklist(userID: String): UTSPromise<ZIMBlacklistCheckedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val callback = object : NZIMBlacklistCheckedCallback {
                override fun onBlacklistChecked(isUserInBlacklist: Boolean, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMBlacklistCheckedResult(isUserInBlacklist = isUserInBlacklist))
                    }
                }
            }
            this._zim!!.checkUserIsInBlacklist(userID, callback as NZIMBlacklistCheckedCallback)
        }
        )
    }
    override fun queryBlacklist(config: ZIMBlacklistQueryConfig): UTSPromise<ZIMBlacklistQueriedResult> {
        return UTSPromise(fun(resolve, reject){
            if (this._zim == null) {
                return reject(this.NoInitErr)
            }
            val _config = NZIMBlacklistQueryConfig()
            _config.count = config.count as Int
            _config.nextFlag = (config.nextFlag ?: 0) as Int
            val callback = object : NZIMBlacklistQueriedCallback {
                override fun onBlacklistQueried(infos: ArrayList<NZIMUserInfo>, nextFlag: Int, errorInfo: NZIMError): Unit {
                    if (isSucc(errorInfo, reject)) {
                        resolve(ZIMBlacklistQueriedResult(nextFlag = nextFlag as Number, blacklist = mZIMUserInfoList(infos)))
                    }
                }
            }
            this._zim!!.queryBlacklist(_config, callback as NZIMBlacklistQueriedCallback)
        }
        )
    }
    override fun onError(callback: ((error: ZIMError) -> Unit)?): Unit {
        this._event!!.eventMap.onError = callback
    }
    override fun onConnectionStateChanged(callback: ((data: ZIMEventOfConnectionStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConnectionStateChanged = callback
    }
    override fun onTokenWillExpire(callback: ((data: ZIMEventOfTokenWillExpireResult) -> Unit)?): Unit {
        this._event!!.eventMap.onTokenWillExpire = callback
    }
    override fun onUserInfoUpdated(callback: ((data: ZIMEventOfUserInfoUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onUserInfoUpdated = callback
    }
    override fun onUserStatusUpdated(callback: ((data: ZIMEventOfUserStatusUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onUserStatusUpdated = callback
    }
    override fun onUserRuleUpdated(callback: ((data: ZIMEventOfUserRuleUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onUserRuleUpdated = callback
    }
    override fun onConversationsAllDeleted(callback: ((data: ZIMEventOfConversationsAllDeletedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConversationsAllDeleted = callback
    }
    override fun onConversationChanged(callback: ((data: ZIMEventOfConversationChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConversationChanged = callback
    }
    override fun onConversationSyncStateChanged(callback: ((data: ZIMEventOfConversationSyncStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConversationSyncStateChanged = callback
    }
    override fun onConversationTotalUnreadMessageCountUpdated(callback: ((data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConversationTotalUnreadMessageCountUpdated = callback
    }
    override fun onConversationMessageReceiptChanged(callback: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onConversationMessageReceiptChanged = callback
    }
    override fun onMessageRevokeReceived(callback: ((data: ZIMEventOfMessageRevokeReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageRevokeReceived = callback
    }
    override fun onMessageReceiptChanged(callback: ((data: ZIMEventOfMessageReceiptChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageReceiptChanged = callback
    }
    override fun onMessageReactionsChanged(callback: ((data: ZIMEventOfMessageReactionsChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageReactionsChanged = callback
    }
    override fun onMessageRepliedCountChanged(callback: ((data: ZIMEventOfMessageRepliedCountChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageRepliedCountChanged = callback
    }
    override fun onMessageRepliedInfoChanged(callback: ((data: ZIMEventOfMessageRepliedInfoChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageRepliedInfoChanged = callback
    }
    override fun onMessagePinStatusChanged(callback: ((data: ZIMEventOfMessagePinStatusChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessagePinStatusChanged = callback
    }
    override fun onMessageDeleted(callback: ((data: ZIMEventOfMessageDeletedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageDeleted = callback
    }
    override fun onMessageEdited(callback: ((data: ZIMEventOfMessageEditedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageEdited = callback
    }
    override fun onMessageSentStatusChanged(callback: ((data: ZIMEventOfMessageSentStatusChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onMessageSentStatusChanged = callback
    }
    override fun onBroadcastMessageReceived(callback: ((data: ZIMEventOfBroadcastMessageReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onBroadcastMessageReceived = callback
    }
    override fun onPeerMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onPeerMessageReceived = callback
    }
    override fun onGroupMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupMessageReceived = callback
    }
    override fun onRoomMessageReceived(callback: ((data: ZIMEventOfConversationMessageReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomMessageReceived = callback
    }
    override fun onRoomStateChanged(callback: ((data: ZIMEventOfRoomStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomStateChanged = callback
    }
    override fun onRoomMemberJoined(callback: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomMemberJoined = callback
    }
    override fun onRoomMemberLeft(callback: ((data: ZIMEventOfRoomMemberChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomMemberLeft = callback
    }
    override fun onRoomAttributesUpdated(callback: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomAttributesUpdated = callback
    }
    override fun onRoomAttributesBatchUpdated(callback: ((data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomAttributesBatchUpdated = callback
    }
    override fun onRoomMemberAttributesUpdated(callback: ((data: ZIMEventOfRoomMembersAttributesUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onRoomMemberAttributesUpdated = callback
    }
    override fun onGroupStateChanged(callback: ((data: ZIMEventOfGroupStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupStateChanged = callback
    }
    override fun onGroupNameUpdated(callback: ((data: ZIMEventOfGroupNameUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupNameUpdated = callback
    }
    override fun onGroupAvatarUrlUpdated(callback: ((data: ZIMEventOfGroupAvatarUrlUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupAvatarUrlUpdated = callback
    }
    override fun onGroupNoticeUpdated(callback: ((data: ZIMEventOfGroupNoticeUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupNoticeUpdated = callback
    }
    override fun onGroupAliasUpdated(callback: ((data: ZIMEventOfGroupAliasUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupAliasUpdated = callback
    }
    override fun onGroupAttributesUpdated(callback: ((data: ZIMEventOfGroupAttributesUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupAttributesUpdated = callback
    }
    override fun onGroupMutedInfoUpdated(callback: ((data: ZIMEventOfGroupMutedInfoUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupMutedInfoUpdated = callback
    }
    override fun onGroupVerifyInfoUpdated(callback: ((data: ZIMEventOfGroupVerifyInfoUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupVerifyInfoUpdated = callback
    }
    override fun onGroupApplicationListChanged(callback: ((data: ZIMEventOfGroupApplicationListChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupApplicationListChanged = callback
    }
    override fun onGroupApplicationUpdated(callback: ((data: ZIMEventOfGroupApplicationUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupApplicationUpdated = callback
    }
    override fun onGroupMemberStateChanged(callback: ((data: ZIMEventOfGroupMemberStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupMemberStateChanged = callback
    }
    override fun onGroupMemberInfoUpdated(callback: ((data: ZIMEventOfGroupMemberInfoUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onGroupMemberInfoUpdated = callback
    }
    override fun onCallInvitationCreated(callback: ((data: ZIMEventOfCallInvitationCreatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallInvitationCreated = callback
    }
    override fun onCallInvitationReceived(callback: ((data: ZIMEventOfCallInvitationReceivedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallInvitationReceived = callback
    }
    override fun onCallInvitationCancelled(callback: ((data: ZIMEventOfCallInvitationCancelledResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallInvitationCancelled = callback
    }
    override fun onCallInvitationTimeout(callback: ((data: ZIMEventOfCallInvitationTimeoutResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallInvitationTimeout = callback
    }
    override fun onCallInvitationEnded(callback: ((data: ZIMEventOfCallInvitationEndedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallInvitationEnded = callback
    }
    override fun onCallUserStateChanged(callback: ((data: ZIMEventOfCallUserStateChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onCallUserStateChanged = callback
    }
    override fun onBlacklistChanged(callback: ((data: ZIMEventOfBlacklistChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onBlacklistChanged = callback
    }
    override fun onFriendListChanged(callback: ((data: ZIMEventOfFriendListChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onFriendListChanged = callback
    }
    override fun onFriendInfoUpdated(callback: ((data: ZIMEventOfFriendInfoUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onFriendInfoUpdated = callback
    }
    override fun onFriendApplicationListChanged(callback: ((data: ZIMEventOfFriendApplicationListChangedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onFriendApplicationListChanged = callback
    }
    override fun onFriendApplicationUpdated(callback: ((data: ZIMEventOfFriendApplicationUpdatedResult) -> Unit)?): Unit {
        this._event!!.eventMap.onFriendApplicationUpdated = callback
    }
    companion object {
        private var _instance: ZIM? = null
        fun setLogConfig(config: ZIMLogConfig): Unit {
            val _config = NZIMLogConfig()
            if (config.logPath != null && config.logPath != "") {
                _config.logPath = config.logPath
            }
            if (config.logSize != null && config.logSize!! > 0) {
                _config.logSize = config.logSize!!.toLong()
            }
            NZIM.setLogConfig(_config)
        }
        fun setCacheConfig(config: ZIMCacheConfig): Unit {
            val _config = NZIMCacheConfig()
            if (config.cachePath != "") {
                _config.cachePath = config.cachePath
            }
            NZIM.setCacheConfig(_config)
        }
        fun setAdvancedConfig(key: String, value: String): Unit {
            NZIM.setAdvancedConfig(key, value)
        }
        fun setGeofencingConfig(areaList: UTSArray<Number>, type: ZIMGeofencingType): Boolean {
            return NZIM.setGeofencingConfig(areaList as ArrayList<Int>, NZIMGeofencingType.getZIMGeofencingType(type.toInt()))
        }
        fun getVersion(): String {
            return NZIM.getVersion()
        }
        fun create(appConfig: ZIMAppConfig): IZIM {
            if (this._instance == null) {
                val appInfo = uni_getAppBaseInfo(null)
                val value = if ((appInfo.isUniAppX ?: false)) {
                    "uni-app-x"
                } else {
                    "uni-app-u"
                }
                NZIM.setAdvancedConfig("zim_cross_platform", value)
                NZIM.setAdvancedConfig("zim_cross_platform_uts", JSON.stringify(appInfo) ?: value)
                val config = NZIMAppConfig()
                config.appID = appConfig.appID.toLong()
                config.appSign = appConfig.appSign
                val nzim = NZIM.create(config, UTSAndroid.getAppContext()!! as Application)
                this._instance = ZIM()
                this._instance!!.initZIM(nzim!!)
            }
            return this._instance!!
        }
        fun getInstance(): IZIM {
            return this._instance!!
        }
    }
}
open class ZIMMessageSentFullCallbackImpl : NZIMMessageSentFullCallback, IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMMessageSentFullCallbackImpl", "uni_modules/zego-zim-uts/utssdk/app-android/index.uts", 3043, 7)
    }
    open lateinit var resolve: ((res: ZIMMessage) -> Unit)
    open lateinit var reject: ((err: Any) -> Unit)
    open var notification: ZIMMessageSendNotification? = null
    constructor(resolve: (res: ZIMMessage) -> Unit, reject: (err: Any) -> Unit, notification: ZIMMessageSendNotification?){
        this.resolve = resolve
        this.reject = reject
        this.notification = notification
    }
    override fun onMessageSent(info: NZIMMessage, errorInfo: NZIMError): Unit {
        if (isSucc(errorInfo, this.reject)) {
            this.resolve(mZIMMessage(info))
        }
    }
    override fun onMessageAttached(info: NZIMMessage): Unit {
        this.notification?.onMessageAttached?.invoke(mZIMMessage(info))
    }
    override fun onMediaUploadingProgress(info: NZIMMediaMessage, currentFileSize: Long, totalFileSize: Long): Unit {
        this.notification?.onMediaUploadingProgress?.invoke(mZIMMessage(info), currentFileSize, totalFileSize)
    }
    override fun onMultipleMediaUploadingProgress(info: NZIMMultipleMessage, currentFileSize: Long, totalFileSize: Long, messageInfoIndex: Int, currentIndexFileSize: Long, totalIndexFileSize: Long): Unit {
        this.notification?.onMultipleMediaUploadingProgress?.invoke(mZIMMessage(info), currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
    }
}
open class ZIMEventHandlerImpl : NZIMEventHandler, IUTSSourceMap {
    override fun `__$getOriginalPosition`(): UTSSourceMapPosition? {
        return UTSSourceMapPosition("ZIMEventHandlerImpl", "uni_modules/zego-zim-uts/utssdk/app-android/index.uts", 3068, 7)
    }
    constructor() : super() {}
    open var eventMap = ZIMEventHandler()
    override fun onError(zim: NZIM, errorInfo: NZIMError): Unit {
        this.eventMap.onError?.invoke(ZIMError(code = errorInfo.code.value(), message = errorInfo.message))
    }
    override fun onConnectionStateChanged(zim: NZIM, state: NZIMConnectionState, event: NZIMConnectionEvent, extendedData: JSONObject): Unit {
        this.eventMap.onConnectionStateChanged?.invoke(ZIMEventOfConnectionStateChangedResult(state = state.value(), event = event.value(), extendedData = UTSAndroid.consoleDebugError(JSON.parseObject(extendedData.toString()), " at uni_modules/zego-zim-uts/utssdk/app-android/index.uts:3079")!!))
    }
    override fun onTokenWillExpire(zim: NZIM, second: Int) {
        this.eventMap.onTokenWillExpire?.invoke(ZIMEventOfTokenWillExpireResult(second = second as Number))
    }
    override fun onUserInfoUpdated(zim: NZIM, info: NZIMUserFullInfo) {
        this.eventMap.onUserInfoUpdated?.invoke(ZIMEventOfUserInfoUpdatedResult(info = mZIMUserFullInfo(info)))
    }
    override fun onUserRuleUpdated(zim: NZIM, info: NZIMUserRule) {
        this.eventMap.onUserRuleUpdated?.invoke(ZIMEventOfUserRuleUpdatedResult(userRule = ZIMUserRule(offlinePushRule = mZIMUserOfflinePushRule(info.offlinePushRule))))
    }
    override fun onUserStatusUpdated(zim: NZIM, infos: ArrayList<NZIMUserStatus>) {
        this.eventMap.onUserStatusUpdated?.invoke(ZIMEventOfUserStatusUpdatedResult(userStatusList = mZIMUserStatusList(infos)))
    }
    override fun onConversationChanged(zim: NZIM, infos: ArrayList<NZIMConversationChangeInfo>) {
        this.eventMap.onConversationChanged?.invoke(ZIMEventOfConversationChangedResult(infoList = mZIMConversationChangeInfoList(infos)))
    }
    override fun onConversationSyncStateChanged(zim: NZIM, state: NZIMConversationSyncState): Unit {
        this.eventMap.onConversationSyncStateChanged?.invoke(ZIMEventOfConversationSyncStateChangedResult(state = state.value()))
    }
    override fun onConversationTotalUnreadMessageCountUpdated(zim: NZIM, count: Int) {
        this.eventMap.onConversationTotalUnreadMessageCountUpdated?.invoke(ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult(totalUnreadMessageCount = count as Number))
    }
    override fun onConversationsAllDeleted(zim: NZIM, info: NZIMConversationsAllDeletedInfo) {
        this.eventMap.onConversationsAllDeleted?.invoke(ZIMEventOfConversationsAllDeletedResult(count = info.count))
    }
    override fun onConversationMessageReceiptChanged(zim: NZIM, infos: ArrayList<NZIMMessageReceiptInfo>) {
        this.eventMap.onConversationMessageReceiptChanged?.invoke(ZIMEventOfMessageReceiptChangedResult(infos = mZIMMessageReceiptInfoList(infos)))
    }
    override fun onPeerMessageReceived(zim: NZIM, infos: ArrayList<NZIMMessage>, info: NZIMMessageReceivedInfo, fromConversationID: String) {
        this.eventMap.onPeerMessageReceived?.invoke(ZIMEventOfConversationMessageReceivedResult(fromConversationID = fromConversationID, info = ZIMMessageReceivedInfo(isOfflineMessage = info.isOfflineMessage), messageList = mZIMMessageList(infos)))
    }
    override fun onRoomMessageReceived(zim: NZIM, infos: ArrayList<NZIMMessage>, info: NZIMMessageReceivedInfo, fromConversationID: String) {
        this.eventMap.onRoomMessageReceived?.invoke(ZIMEventOfConversationMessageReceivedResult(fromConversationID = fromConversationID, info = ZIMMessageReceivedInfo(isOfflineMessage = info.isOfflineMessage), messageList = mZIMMessageList(infos)))
    }
    override fun onGroupMessageReceived(zim: NZIM, infos: ArrayList<NZIMMessage>, info: NZIMMessageReceivedInfo, fromConversationID: String) {
        this.eventMap.onGroupMessageReceived?.invoke(ZIMEventOfConversationMessageReceivedResult(fromConversationID = fromConversationID, info = ZIMMessageReceivedInfo(isOfflineMessage = info.isOfflineMessage), messageList = mZIMMessageList(infos)))
    }
    override fun onBroadcastMessageReceived(zim: NZIM, info: NZIMMessage) {
        this.eventMap.onBroadcastMessageReceived?.invoke(ZIMEventOfBroadcastMessageReceivedResult(message = mZIMMessage(info)))
    }
    override fun onMessageSentStatusChanged(zim: NZIM, infos: ArrayList<NZIMMessageSentStatusChangeInfo>) {
        this.eventMap.onMessageSentStatusChanged?.invoke(ZIMEventOfMessageSentStatusChangedResult(infos = mZIMMessageSentStatusChangeInfoList(infos)))
    }
    override fun onMessageDeleted(zim: NZIM, info: NZIMMessageDeletedInfo) {
        this.eventMap.onMessageDeleted?.invoke(ZIMEventOfMessageDeletedResult(conversationID = info.conversationID, conversationType = info.conversationType.value(), messageDeleteType = info.messageDeleteType.value(), isDeleteConversationAllMessage = info.isDeleteConversationAllMessage, messageList = mZIMMessageList(info.messageList)))
    }
    override fun onMessageEdited(zim: NZIM, infos: ArrayList<NZIMMessage>) {
        this.eventMap.onMessageEdited?.invoke(ZIMEventOfMessageEditedResult(messageList = mZIMMessageList(infos)))
    }
    override fun onMessageRevokeReceived(zim: NZIM, infos: ArrayList<NZIMRevokeMessage>) {
        this.eventMap.onMessageRevokeReceived?.invoke(ZIMEventOfMessageRevokeReceivedResult(messageList = mZIMMessageList(infos as ArrayList<NZIMMessage>)))
    }
    override fun onMessageReceiptChanged(zim: NZIM, infos: ArrayList<NZIMMessageReceiptInfo>) {
        this.eventMap.onMessageReceiptChanged?.invoke(ZIMEventOfMessageReceiptChangedResult(infos = mZIMMessageReceiptInfoList(infos)))
    }
    override fun onMessageReactionsChanged(zim: NZIM, infos: ArrayList<NZIMMessageReaction>) {
        this.eventMap.onMessageReactionsChanged?.invoke(ZIMEventOfMessageReactionsChangedResult(reactions = mZIMMessageReactionList(infos)))
    }
    override fun onMessageRepliedInfoChanged(zim: NZIM, infos: ArrayList<NZIMMessage>) {
        this.eventMap.onMessageRepliedInfoChanged?.invoke(ZIMEventOfMessageRepliedInfoChangedResult(messageList = mZIMMessageList(infos)))
    }
    override fun onMessageRepliedCountChanged(zim: NZIM, infos: ArrayList<NZIMMessageRootRepliedCountInfo>) {
        this.eventMap.onMessageRepliedCountChanged?.invoke(ZIMEventOfMessageRepliedCountChangedResult(infos = mZIMMessageRootRepliedCountInfoList(infos)))
    }
    override fun onMessagePinStatusChanged(zim: NZIM, infos: ArrayList<NZIMMessagePinStatusChangeInfo>) {
        this.eventMap.onMessagePinStatusChanged?.invoke(ZIMEventOfMessagePinStatusChangedResult(infos = mZIMMessagePinStatusChangeInfoList(infos)))
    }
    override fun onRoomStateChanged(zim: NZIM, state: NZIMRoomState, event: NZIMRoomEvent, extendedData: JSONObject, roomID: String) {
        this.eventMap.onRoomStateChanged?.invoke(ZIMEventOfRoomStateChangedResult(roomID = roomID, state = state.value(), event = event.value(), extendedData = UTSAndroid.consoleDebugError(JSON.parseObject(extendedData.toString()), " at uni_modules/zego-zim-uts/utssdk/app-android/index.uts:3171")!!))
    }
    override fun onRoomMemberJoined(zim: NZIM, infos: ArrayList<NZIMUserInfo>, roomID: String) {
        this.eventMap.onRoomMemberJoined?.invoke(ZIMEventOfRoomMemberChangedResult(roomID = roomID, memberList = mZIMUserInfoList(infos)))
    }
    override fun onRoomMemberLeft(zim: NZIM, infos: ArrayList<NZIMUserInfo>, roomID: String) {
        this.eventMap.onRoomMemberLeft?.invoke(ZIMEventOfRoomMemberChangedResult(roomID = roomID, memberList = mZIMUserInfoList(infos)))
    }
    override fun onRoomAttributesUpdated(zim: NZIM, info: NZIMRoomAttributesUpdateInfo, roomID: String) {
        this.eventMap.onRoomAttributesUpdated?.invoke(ZIMEventOfRoomAttributesUpdatedResult(roomID = roomID, infos = _uA(
            ZIMRoomAttributesUpdateInfo(action = info.action.value(), roomAttributes = mMap(info.roomAttributes))
        )))
    }
    override fun onRoomAttributesBatchUpdated(zim: NZIM, infos: ArrayList<NZIMRoomAttributesUpdateInfo>, roomID: String) {
        this.eventMap.onRoomAttributesBatchUpdated?.invoke(ZIMEventOfRoomAttributesUpdatedResult(roomID = roomID, infos = mZIMRoomAttributesUpdateInfoList(infos)))
    }
    override fun onRoomMemberAttributesUpdated(zim: NZIM, infos: ArrayList<NZIMRoomMemberAttributesUpdateInfo>, operatedInfo: NZIMRoomOperatedInfo, roomID: String) {
        this.eventMap.onRoomMemberAttributesUpdated?.invoke(ZIMEventOfRoomMembersAttributesUpdatedResult(roomID = roomID, infos = mZIMRoomMemberAttributesUpdateInfoList(infos), operatedInfo = ZIMRoomOperatedInfo(userID = operatedInfo.userID)))
    }
    override fun onGroupStateChanged(zim: NZIM, state: NZIMGroupState, event: NZIMGroupEvent, operatedInfo: NZIMGroupOperatedInfo, groupInfo: NZIMGroupFullInfo) {
        this.eventMap.onGroupStateChanged?.invoke(ZIMEventOfGroupStateChangedResult(state = state.value(), event = event.value(), operatedInfo = mZIMGroupOperatedInfo(operatedInfo), groupInfo = mZIMGroupFullInfo(groupInfo)))
    }
    override fun onGroupNameUpdated(zim: NZIM, groupName: String, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupNameUpdated?.invoke(ZIMEventOfGroupNameUpdatedResult(groupID = groupID, groupName = groupName, operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupAvatarUrlUpdated(zim: NZIM, groupAvatarUrl: String, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupAvatarUrlUpdated?.invoke(ZIMEventOfGroupAvatarUrlUpdatedResult(groupID = groupID, groupAvatarUrl = groupAvatarUrl, operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupNoticeUpdated(zim: NZIM, groupNotice: String, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupNoticeUpdated?.invoke(ZIMEventOfGroupNoticeUpdatedResult(groupID = groupID, groupNotice = groupNotice, operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupAliasUpdated(zim: NZIM, groupAlias: String, operatedUserID: String, groupID: String) {
        this.eventMap.onGroupAliasUpdated?.invoke(ZIMEventOfGroupAliasUpdatedResult(groupID = groupID, groupAlias = groupAlias, operatedUserID = operatedUserID))
    }
    override fun onGroupAttributesUpdated(zim: NZIM, infos: ArrayList<NZIMGroupAttributesUpdateInfo>, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupAttributesUpdated?.invoke(ZIMEventOfGroupAttributesUpdatedResult(groupID = groupID, infoList = mZIMGroupAttributesUpdateInfoList(infos), operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupMutedInfoUpdated(zim: NZIM, info: NZIMGroupMuteInfo, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupMutedInfoUpdated?.invoke(ZIMEventOfGroupMutedInfoUpdatedResult(groupID = groupID, mutedInfo = mZIMGroupMuteInfo(info), operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupVerifyInfoUpdated(zim: NZIM, info: NZIMGroupVerifyInfo, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupVerifyInfoUpdated?.invoke(ZIMEventOfGroupVerifyInfoUpdatedResult(groupID = groupID, verifyInfo = mZIMGroupVerifyInfo(info), operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupMemberStateChanged(zim: NZIM, state: NZIMGroupMemberState, event: NZIMGroupMemberEvent, infos: ArrayList<NZIMGroupMemberInfo>, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupMemberStateChanged?.invoke(ZIMEventOfGroupMemberStateChangedResult(groupID = groupID, state = state.value(), event = event.value(), userList = mZIMGroupMemberInfoList(infos), operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupMemberInfoUpdated(zim: NZIM, infos: ArrayList<NZIMGroupMemberInfo>, operatedInfo: NZIMGroupOperatedInfo, groupID: String) {
        this.eventMap.onGroupMemberInfoUpdated?.invoke(ZIMEventOfGroupMemberInfoUpdatedResult(groupID = groupID, userList = mZIMGroupMemberInfoList(infos), operatedInfo = mZIMGroupOperatedInfo(operatedInfo)))
    }
    override fun onGroupApplicationUpdated(zim: NZIM, infos: ArrayList<NZIMGroupApplicationInfo>) {
        this.eventMap.onGroupApplicationUpdated?.invoke(ZIMEventOfGroupApplicationUpdatedResult(applicationList = mZIMGroupApplicationInfoList(infos)))
    }
    override fun onGroupApplicationListChanged(zim: NZIM, infos: ArrayList<NZIMGroupApplicationInfo>, action: NZIMGroupApplicationListChangeAction) {
        this.eventMap.onGroupApplicationListChanged?.invoke(ZIMEventOfGroupApplicationListChangedResult(action = action.value(), applicationList = mZIMGroupApplicationInfoList(infos)))
    }
    override fun onCallInvitationCreated(zim: NZIM, info: NZIMCallInvitationCreatedInfo, callID: String) {
        this.eventMap.onCallInvitationCreated?.invoke(ZIMEventOfCallInvitationCreatedResult(callID = callID, mode = info.mode.value(), caller = info.caller, extendedData = info.extendedData, timeout = info.timeout, createTime = info.createTime, callUserList = mZIMCallUserInfoList(info.callUserList)))
    }
    override fun onCallInvitationReceived(zim: NZIM, info: NZIMCallInvitationReceivedInfo, callID: String) {
        this.eventMap.onCallInvitationReceived?.invoke(ZIMEventOfCallInvitationReceivedResult(callID = callID, mode = info.mode.value(), caller = info.caller, inviter = info.inviter, extendedData = info.extendedData, timeout = info.timeout, createTime = info.createTime, callUserList = mZIMCallUserInfoList(info.callUserList)))
    }
    override fun onCallInvitationCancelled(zim: NZIM, info: NZIMCallInvitationCancelledInfo, callID: String) {
        this.eventMap.onCallInvitationCancelled?.invoke(ZIMEventOfCallInvitationCancelledResult(callID = callID, mode = info.mode.value(), inviter = info.inviter, extendedData = info.extendedData))
    }
    override fun onCallInvitationTimeout(zim: NZIM, info: NZIMCallInvitationTimeoutInfo, callID: String) {
        this.eventMap.onCallInvitationTimeout?.invoke(ZIMEventOfCallInvitationTimeoutResult(callID = callID, mode = info.mode.value()))
    }
    override fun onCallInvitationEnded(zim: NZIM, info: NZIMCallInvitationEndedInfo, callID: String) {
        this.eventMap.onCallInvitationEnded?.invoke(ZIMEventOfCallInvitationEndedResult(callID = callID, mode = info.mode.value(), caller = info.caller, operatedUserID = info.operatedUserID, extendedData = info.extendedData, endTime = info.endTime))
    }
    override fun onCallUserStateChanged(zim: NZIM, info: NZIMCallUserStateChangeInfo, callID: String) {
        this.eventMap.onCallUserStateChanged?.invoke(ZIMEventOfCallUserStateChangedResult(callID = callID, callUserList = mZIMCallUserInfoList(info.callUserList)))
    }
    override fun onBlacklistChanged(zim: NZIM, infos: ArrayList<NZIMUserInfo>, action: NZIMBlacklistChangeAction) {
        this.eventMap.onBlacklistChanged?.invoke(ZIMEventOfBlacklistChangedResult(action = action.value(), userList = mZIMUserInfoList(infos)))
    }
    override fun onFriendInfoUpdated(zim: NZIM, infos: ArrayList<NZIMFriendInfo>) {
        this.eventMap.onFriendInfoUpdated?.invoke(ZIMEventOfFriendInfoUpdatedResult(friendList = mZIMFriendInfoList(infos)))
    }
    override fun onFriendListChanged(zim: NZIM, infos: ArrayList<NZIMFriendInfo>, action: NZIMFriendListChangeAction) {
        this.eventMap.onFriendListChanged?.invoke(ZIMEventOfFriendListChangedResult(action = action.value(), friendList = mZIMFriendInfoList(infos)))
    }
    override fun onFriendApplicationUpdated(zim: NZIM, infos: ArrayList<NZIMFriendApplicationInfo>) {
        this.eventMap.onFriendApplicationUpdated?.invoke(ZIMEventOfFriendApplicationUpdatedResult(applicationList = mZIMFriendApplicationInfoList(infos)))
    }
    override fun onFriendApplicationListChanged(zim: NZIM, infos: ArrayList<NZIMFriendApplicationInfo>, action: NZIMFriendApplicationListChangeAction) {
        this.eventMap.onFriendApplicationListChanged?.invoke(ZIMEventOfFriendApplicationListChangedResult(action = action.value(), applicationList = mZIMFriendApplicationInfoList(infos)))
    }
}
open class ZIMAppConfigJSONObject : UTSJSONObject() {
    open lateinit var appID: Number
    open lateinit var appSign: String
}
open class ZIMLogConfigJSONObject : UTSJSONObject() {
    open var logPath: String? = null
    open var logSize: Number? = null
    open var logLevel: String? = null
}
open class ZIMLoginConfigJSONObject : UTSJSONObject() {
    open lateinit var token: String
    open lateinit var userName: String
    open lateinit var customStatus: String
    open var isOfflineLogin: Boolean = false
}
open class ZIMCacheConfigJSONObject : UTSJSONObject() {
    open lateinit var cachePath: String
}
open class ZIMUserOfflinePushRuleJSONObject : UTSJSONObject() {
    open lateinit var onlinePlatforms: UTSArray<ZIMPlatformType>
    open lateinit var notToReceiveOfflinePushPlatforms: UTSArray<ZIMPlatformType>
}
open class ZIMUsersInfoQueryConfigJSONObject : UTSJSONObject() {
    open var isQueryFromServer: Boolean = false
}
open class ZIMUserStatusSubscribeConfigJSONObject : UTSJSONObject() {
    open lateinit var subscriptionDuration: Number
}
open class ZIMSubscribedUserStatusQueryConfigJSONObject : UTSJSONObject() {
    open var userIDs: UTSArray<String>? = null
}
open class ZIMConversationBaseInfoJSONObject : UTSJSONObject() {
    open lateinit var conversationID: String
    open lateinit var conversationType: ZIMConversationType
}
open class ZIMMessageRepliedInfoJSONObject : UTSJSONObject() {
    open lateinit var state: ZIMMessageRepliedInfoState
    open lateinit var messageSeq: Number
    open lateinit var messageID: String
    open lateinit var senderUserID: String
    open lateinit var sentTime: Number
    open lateinit var messageInfo: ZIMMessageLiteInfo
}
open class ZIMMessageLiteInfoJSONObject : UTSJSONObject() {
    open lateinit var type: ZIMMessageType
    open var message: String? = null
    open var title: String? = null
    open var summary: String? = null
    open var subType: Number? = null
    open var searchedContent: String? = null
    open var messageInfoList: UTSArray<Any>? = null
    open var fileLocalPath: Any? = null
    open var fileDownloadUrl: String? = null
    open var fileName: String? = null
    open var fileSize: Number? = null
    open var thumbnailDownloadUrl: String? = null
    open var thumbnailLocalPath: String? = null
    open var largeImageDownloadUrl: String? = null
    open var largeImageLocalPath: String? = null
    open var originalImageWidth: Number? = null
    open var originalImageHeight: Number? = null
    open var thumbnailWidth: Number? = null
    open var thumbnailHeight: Number? = null
    open var largeImageWidth: Number? = null
    open var largeImageHeight: Number? = null
    open var audioDuration: Number? = null
    open var videoDuration: Number? = null
    open var videoFirstFrameDownloadUrl: String? = null
    open var videoFirstFrameLocalPath: String? = null
    open var videoFirstFrameWidth: Number? = null
    open var videoFirstFrameHeight: Number? = null
}
open class ZIMMessageJSONObject : UTSJSONObject() {
    open lateinit var type: ZIMMessageType
    open var extendedData: String? = null
    open var localExtendedData: String? = null
    open var mentionedUserIDs: UTSArray<String>? = null
    open var isMentionAll: Boolean? = null
    open var message: Any? = null
    open var title: String? = null
    open var summary: String? = null
    open var messageList: UTSArray<Any>? = null
    open var combineID: String? = null
    open var subType: Number? = null
    open var searchedContent: String? = null
    open var messageInfoList: UTSArray<ZIMMessageLiteInfo>? = null
    open var fileLocalPath: Any? = null
    open var fileDownloadUrl: String? = null
    open var fileName: String? = null
    open var fileSize: Number? = null
    open var fileUID: String? = null
    open var thumbnailDownloadUrl: String? = null
    open var thumbnailLocalPath: String? = null
    open var largeImageDownloadUrl: String? = null
    open var largeImageLocalPath: String? = null
    open var originalImageWidth: Number? = null
    open var originalImageHeight: Number? = null
    open var thumbnailWidth: Number? = null
    open var thumbnailHeight: Number? = null
    open var largeImageWidth: Number? = null
    open var largeImageHeight: Number? = null
    open var audioDuration: Number? = null
    open var videoDuration: Number? = null
    open var videoFirstFrameDownloadUrl: String? = null
    open var videoFirstFrameLocalPath: String? = null
    open var videoFirstFrameWidth: Number? = null
    open var videoFirstFrameHeight: Number? = null
    open var revokeType: ZIMRevokeType? = null
    open var revokeStatus: ZIMMessageRevokeStatus? = null
    open var revokeTimestamp: Number? = null
    open var operatedUserID: String? = null
    open var revokeExtendedData: String? = null
    open var originalMessageType: ZIMMessageType? = null
    open var originalTextMessageContent: String? = null
    open var event: ZIMTipsMessageEvent? = null
    open var operatedUser: ZIMGroupMemberSimpleInfo? = null
    open var targetUserList: UTSArray<ZIMGroupMemberSimpleInfo>? = null
    open var changeInfo: ZIMTipsMessageChangeInfo? = null
    open var localMessageID: String? = null
    open var messageID: String? = null
    open var senderUserID: String? = null
    open var timestamp: Number? = null
    open var conversationID: String? = null
    open var conversationType: ZIMConversationType? = null
    open var direction: ZIMMessageDirection? = null
    open var sentStatus: ZIMMessageSentStatus? = null
    open var orderKey: Number? = null
    open var messageSeq: Number? = null
    open var receiptStatus: ZIMMessageReceiptStatus? = null
    open var reactions: UTSArray<ZIMMessageReaction>? = null
    open var isUserInserted: Boolean? = null
    open var isServerMessage: Boolean? = null
    open var isBroadcastMessage: Boolean? = null
    open var isGroupTargetedMessage: Boolean? = null
    open var editorUserID: String? = null
    open var editedTime: Number? = null
    open var pinnedUserID: String? = null
    open var pinnedTime: Number? = null
    open var rootRepliedCount: Number? = null
    open var repliedInfo: ZIMMessageRepliedInfo? = null
}
open class ZIMTipsMessageChangeInfoJSONObject : UTSJSONObject() {
    open lateinit var type: ZIMTipsMessageChangeInfoType
    open var groupDataFlag: Number? = null
    open var groupName: String? = null
    open var groupAvatarUrl: String? = null
    open var groupNotice: String? = null
    open var groupMutedInfo: ZIMGroupMuteInfo? = null
    open var memberRole: Number? = null
    open var muteExpiredTime: Number? = null
    open var groupNewOwner: ZIMGroupMemberSimpleInfo? = null
    open var isPinned: Boolean? = null
}
open class ZIMConversationQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open var nextConversation: String? = null
}
open class ZIMConversationTotalUnreadMessageCountQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var marks: UTSArray<Number>
    open lateinit var conversationTypes: UTSArray<ZIMConversationType>
}
open class ZIMConversationFilterOptionJSONObject : UTSJSONObject() {
    open lateinit var marks: UTSArray<Number>
    open lateinit var conversationTypes: UTSArray<ZIMConversationType>
    open var isOnlyUnreadConversation: Boolean = false
    open lateinit var pinnedFilter: ZIMConversationPinnedFilter
}
open class ZIMConversationDeleteConfigJSONObject : UTSJSONObject() {
    open var isAlsoDeleteServerConversation: Boolean = false
}
open class ZIMPushConfigJSONObject : UTSJSONObject() {
    open lateinit var title: String
    open lateinit var content: String
    open var payload: String? = null
    open var resourcesID: String? = null
    open var badgeIncrement: Number? = null
    open var enableBadge: Boolean? = null
    open var voIPConfig: ZIMVoIPConfig? = null
    open var privateMessageTemplate: ZIMOfflinePushPrivateMessageTemplate? = null
}
open class ZIMMessageSendConfigJSONObject : UTSJSONObject() {
    open lateinit var priority: ZIMMessagePriority
    open var hasReceipt: Boolean? = null
    open var isRetrySend: Boolean? = null
    open var isNotifyMentionedUsers: Boolean? = null
    open var disableUnreadMessageCount: Boolean? = null
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMMessageEditConfigJSONObject : UTSJSONObject() {
}
open class ZIMSendingMessageCancelConfigJSONObject : UTSJSONObject() {
}
open class ZIMMessageRepliedListQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMMessageDeleteConfigJSONObject : UTSJSONObject() {
    open var isAlsoDeleteServerMessage: Boolean = false
}
open class ZIMMessageQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open var reverse: Boolean = false
    open var nextMessage: String? = null
}
open class ZIMGroupMessageReceiptMemberQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMMessageRevokeConfigJSONObject : UTSJSONObject() {
    open lateinit var revokeExtendedData: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMMessageReactionUserQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var reactionType: String
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMFileCacheQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var endTime: Number
}
open class ZIMFileCacheClearConfigJSONObject : UTSJSONObject() {
    open lateinit var endTime: Number
}
open class ZIMMessageImportConfigJSONObject : UTSJSONObject() {
}
open class ZIMMessageExportConfigJSONObject : UTSJSONObject() {
}
open class ZIMMediaDownloadConfigJSONObject : UTSJSONObject() {
    open lateinit var messageInfoIndex: Number
}
open class ZIMMessageSendNotificationJSONObject : UTSJSONObject() {
    open lateinit var onMessageAttached: UTSCallback
    open var onMediaUploadingProgress: UTSCallback? = null
    open var onMultipleMediaUploadingProgress: UTSCallback? = null
}
open class ZIMRoomInfoJSONObject : UTSJSONObject() {
    open lateinit var roomID: String
    open lateinit var roomName: String
}
open class ZIMRoomMemberQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: String
}
open class ZIMRoomAdvancedConfigJSONObject : UTSJSONObject() {
    open lateinit var roomAttributes: UTSJSONObject
    open lateinit var roomDestroyDelayTime: Number
}
open class ZIMRoomAttributesDeleteConfigJSONObject : UTSJSONObject() {
    open var isForce: Boolean = false
}
open class ZIMRoomAttributesSetConfigJSONObject : UTSJSONObject() {
    open var isForce: Boolean = false
    open var isUpdateOwner: Boolean = false
    open var isDeleteAfterOwnerLeft: Boolean = false
}
open class ZIMRoomAttributesBatchOperationConfigJSONObject : UTSJSONObject() {
    open var isForce: Boolean = false
    open var isUpdateOwner: Boolean = false
    open var isDeleteAfterOwnerLeft: Boolean = false
}
open class ZIMRoomMemberAttributesSetConfigJSONObject : UTSJSONObject() {
    open var isDeleteAfterOwnerLeft: Boolean = false
}
open class ZIMRoomMemberAttributesQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: String
}
open class ZIMGroupInfoJSONObject : UTSJSONObject() {
    open lateinit var groupID: String
    open lateinit var groupName: String
    open lateinit var groupAvatarUrl: String
}
open class ZIMGroupMemberSimpleInfoJSONObject : UTSJSONObject() {
    open lateinit var userID: String
    open lateinit var userName: String
    open lateinit var userAvatarUrl: String
    open lateinit var memberNickname: String
    open lateinit var memberRole: Number
}
open class ZIMGroupMuteConfigJSONObject : UTSJSONObject() {
    open lateinit var mode: ZIMGroupMuteMode
    open lateinit var duration: Number
    open lateinit var roles: UTSArray<Number>
}
open class ZIMGroupMemberMuteConfigJSONObject : UTSJSONObject() {
    open lateinit var duration: Number
}
open class ZIMGroupJoinApplicationSendConfigJSONObject : UTSJSONObject() {
    open lateinit var wording: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupJoinApplicationAcceptConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupJoinApplicationRejectConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupInviteApplicationSendConfigJSONObject : UTSJSONObject() {
    open lateinit var wording: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupInviteApplicationAcceptConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupInviteApplicationRejectConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMGroupApplicationListQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMGroupAdvancedConfigJSONObject : UTSJSONObject() {
    open lateinit var groupNotice: String
    open lateinit var groupAttributes: UTSJSONObject
    open lateinit var maxMemberCount: Number
    open lateinit var joinMode: ZIMGroupJoinMode
    open lateinit var inviteMode: ZIMGroupInviteMode
    open lateinit var beInviteMode: ZIMGroupBeInviteMode
}
open class ZIMGroupMemberQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMCallInviteConfigJSONObject : UTSJSONObject() {
    open lateinit var mode: ZIMCallInvitationMode
    open lateinit var timeout: Number
    open lateinit var extendedData: String
    open var enableNotReceivedCheck: Boolean? = null
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMCallCancelConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMCallAcceptConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
}
open class ZIMCallRejectConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
}
open class ZIMCallingInviteConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMCallQuitConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMCallEndConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMCallJoinConfigJSONObject : UTSJSONObject() {
    open lateinit var extendedData: String
}
open class ZIMCallInvitationQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMConversationSearchConfigJSONObject : UTSJSONObject() {
    open lateinit var keywords: UTSArray<String>
    open lateinit var senderUserIDs: UTSArray<String>
    open lateinit var messageTypes: UTSArray<ZIMMessageType>
    open lateinit var subMessageTypes: UTSArray<Number>
    open lateinit var startTime: Number
    open lateinit var endTime: Number
    open lateinit var totalConversationCount: Number
    open lateinit var conversationMessageCount: Number
    open lateinit var nextFlag: Number
}
open class ZIMMessageSearchConfigJSONObject : UTSJSONObject() {
    open lateinit var keywords: UTSArray<String>
    open lateinit var senderUserIDs: UTSArray<String>
    open lateinit var messageTypes: UTSArray<ZIMMessageType>
    open lateinit var subMessageTypes: UTSArray<Number>
    open lateinit var startTime: Number
    open lateinit var endTime: Number
    open lateinit var order: ZIMMessageOrder
    open lateinit var count: Number
    open var nextMessage: String? = null
}
open class ZIMGroupSearchConfigJSONObject : UTSJSONObject() {
    open lateinit var keywords: UTSArray<String>
    open var isAlsoMatchGroupMemberUserName: Boolean = false
    open var isAlsoMatchGroupMemberNickname: Boolean = false
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMGroupMemberSearchConfigJSONObject : UTSJSONObject() {
    open lateinit var keywords: UTSArray<String>
    open var isAlsoMatchGroupMemberNickname: Boolean = false
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMFriendAddConfigJSONObject : UTSJSONObject() {
    open lateinit var wording: String
    open lateinit var friendAlias: String
    open lateinit var friendAttributes: UTSJSONObject
}
open class ZIMFriendApplicationSendConfigJSONObject : UTSJSONObject() {
    open lateinit var wording: String
    open lateinit var friendAlias: String
    open lateinit var friendAttributes: UTSJSONObject
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMFriendDeleteConfigJSONObject : UTSJSONObject() {
    open lateinit var type: ZIMFriendDeleteType
}
open class ZIMFriendRelationCheckConfigJSONObject : UTSJSONObject() {
    open lateinit var type: ZIMFriendRelationCheckType
}
open class ZIMFriendApplicationAcceptConfigJSONObject : UTSJSONObject() {
    open lateinit var friendAlias: String
    open lateinit var friendAttributes: UTSJSONObject
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMFriendApplicationRejectConfigJSONObject : UTSJSONObject() {
    open var pushConfig: ZIMPushConfig? = null
}
open class ZIMFriendListQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMFriendApplicationListQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMFriendSearchConfigJSONObject : UTSJSONObject() {
    open lateinit var keywords: UTSArray<String>
    open var isAlsoMatchFriendAlias: Boolean = false
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMBlacklistQueryConfigJSONObject : UTSJSONObject() {
    open lateinit var count: Number
    open lateinit var nextFlag: Number
}
open class ZIMByJs : ZIM {
    constructor() : super() {}
    open fun initZIMByJs(zim: NZIM) {
        return this.initZIM(zim)
    }
    open fun destroyByJs(): Unit {
        return this.destroy()
    }
    open suspend fun uploadLogByJs(): Deferred<Unit> {
        return toDeferred(this.uploadLog())
    }
    open suspend fun queryLocalFileCacheByJs(config: ZIMFileCacheQueryConfigJSONObject): Deferred<ZIMFileCacheQueriedResult> {
        return toDeferred(this.queryLocalFileCache(ZIMFileCacheQueryConfig(endTime = config.endTime)))
    }
    open suspend fun clearLocalFileCacheByJs(config: ZIMFileCacheClearConfigJSONObject): Deferred<Unit> {
        return toDeferred(this.clearLocalFileCache(ZIMFileCacheClearConfig(endTime = config.endTime)))
    }
    open suspend fun loginByJs(userID: String, config: ZIMLoginConfigJSONObject): Deferred<Unit> {
        return toDeferred(this.login(userID, ZIMLoginConfig(token = config.token, userName = config.userName, customStatus = config.customStatus, isOfflineLogin = config.isOfflineLogin)))
    }
    open fun logoutByJs(): Unit {
        return this.logout()
    }
    open suspend fun renewTokenByJs(token: String): Deferred<ZIMTokenRenewedResult> {
        return toDeferred(this.renewToken(token))
    }
    open suspend fun updateUserNameByJs(userName: String): Deferred<ZIMUserNameUpdatedResult> {
        return toDeferred(this.updateUserName(userName))
    }
    open suspend fun updateUserAvatarUrlByJs(userAvatarUrl: String): Deferred<ZIMUserAvatarUrlUpdatedResult> {
        return toDeferred(this.updateUserAvatarUrl(userAvatarUrl))
    }
    open suspend fun updateUserExtendedDataByJs(extendedData: String): Deferred<ZIMUserExtendedDataUpdatedResult> {
        return toDeferred(this.updateUserExtendedData(extendedData))
    }
    open suspend fun updateUserCustomStatusByJs(customStatus: String): Deferred<ZIMUserCustomStatusUpdatedResult> {
        return toDeferred(this.updateUserCustomStatus(customStatus))
    }
    open suspend fun updateUserOfflinePushRuleByJs(offlinePushRule: ZIMUserOfflinePushRuleJSONObject): Deferred<ZIMUserOfflinePushRuleUpdatedResult> {
        return toDeferred(this.updateUserOfflinePushRule(ZIMUserOfflinePushRule(onlinePlatforms = offlinePushRule.onlinePlatforms, notToReceiveOfflinePushPlatforms = offlinePushRule.notToReceiveOfflinePushPlatforms)))
    }
    open suspend fun querySelfUserInfoByJs(): Deferred<ZIMSelfUserInfoQueriedResult> {
        return toDeferred(this.querySelfUserInfo())
    }
    open suspend fun queryUsersInfoByJs(userIDs: UTSArray<String>, config: ZIMUsersInfoQueryConfigJSONObject): Deferred<ZIMUsersInfoQueriedResult> {
        return toDeferred(this.queryUsersInfo(userIDs, ZIMUsersInfoQueryConfig(isQueryFromServer = config.isQueryFromServer)))
    }
    open suspend fun subscribeUsersStatusByJs(userIDs: UTSArray<String>, config: ZIMUserStatusSubscribeConfigJSONObject): Deferred<ZIMUsersStatusSubscribedResult> {
        return toDeferred(this.subscribeUsersStatus(userIDs, ZIMUserStatusSubscribeConfig(subscriptionDuration = config.subscriptionDuration)))
    }
    open suspend fun unsubscribeUsersStatusByJs(userIDs: UTSArray<String>): Deferred<ZIMUsersStatusUnsubscribedResult> {
        return toDeferred(this.unsubscribeUsersStatus(userIDs))
    }
    open suspend fun queryUsersStatusByJs(userIDs: UTSArray<String>): Deferred<ZIMUsersStatusQueriedResult> {
        return toDeferred(this.queryUsersStatus(userIDs))
    }
    open suspend fun querySubscribedUserStatusListByJs(config: ZIMSubscribedUserStatusQueryConfigJSONObject): Deferred<ZIMSubscribedUserStatusListQueriedResult> {
        return toDeferred(this.querySubscribedUserStatusList(ZIMSubscribedUserStatusQueryConfig(userIDs = config.userIDs)))
    }
    open suspend fun queryConversationByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationQueriedResult> {
        return toDeferred(this.queryConversation(conversationID, conversationType))
    }
    open suspend fun queryConversationListByJs(config: ZIMConversationQueryConfigJSONObject, option: ZIMConversationFilterOptionJSONObject?): Deferred<ZIMConversationListQueriedResult> {
        return toDeferred(this.queryConversationList(ZIMConversationQueryConfig(count = config.count, nextConversation = config.nextConversation), if (option != null) {
            ZIMConversationFilterOption(marks = option!!.marks, conversationTypes = option!!.conversationTypes, isOnlyUnreadConversation = option!!.isOnlyUnreadConversation, pinnedFilter = option!!.pinnedFilter)
        } else {
            null
        }
        ))
    }
    open suspend fun queryConversationPinnedListByJs(config: ZIMConversationQueryConfigJSONObject): Deferred<ZIMConversationPinnedListQueriedResult> {
        return toDeferred(this.queryConversationPinnedList(ZIMConversationQueryConfig(count = config.count, nextConversation = config.nextConversation)))
    }
    open suspend fun queryConversationTotalUnreadMessageCountByJs(config: ZIMConversationTotalUnreadMessageCountQueryConfigJSONObject): Deferred<ZIMConversationTotalUnreadMessageCountQueriedResult> {
        return toDeferred(this.queryConversationTotalUnreadMessageCount(ZIMConversationTotalUnreadMessageCountQueryConfig(marks = config.marks, conversationTypes = config.conversationTypes)))
    }
    open suspend fun deleteConversationByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMConversationDeleteConfigJSONObject): Deferred<ZIMConversationDeletedResult> {
        return toDeferred(this.deleteConversation(conversationID, conversationType, ZIMConversationDeleteConfig(isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation)))
    }
    open suspend fun deleteAllConversationsByJs(config: ZIMConversationDeleteConfigJSONObject): Deferred<Unit> {
        return toDeferred(this.deleteAllConversations(ZIMConversationDeleteConfig(isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation)))
    }
    open suspend fun deleteAllConversationMessagesByJs(config: ZIMMessageDeleteConfigJSONObject): Deferred<Unit> {
        return toDeferred(this.deleteAllConversationMessages(ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    open suspend fun clearConversationUnreadMessageCountByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationUnreadMessageCountClearedResult> {
        return toDeferred(this.clearConversationUnreadMessageCount(conversationID, conversationType))
    }
    open suspend fun clearConversationTotalUnreadMessageCountByJs(): Deferred<Unit> {
        return toDeferred(this.clearConversationTotalUnreadMessageCount())
    }
    open suspend fun updateConversationPinnedStateByJs(isPinned: Boolean, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationPinnedStateUpdatedResult> {
        return toDeferred(this.updateConversationPinnedState(isPinned, conversationID, conversationType))
    }
    open suspend fun setConversationDraftByJs(draft: String, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationDraftSetResult> {
        return toDeferred(this.setConversationDraft(draft, conversationID, conversationType))
    }
    open suspend fun setConversationMarkByJs(markType: Number, enable: Boolean, conversationInfos: UTSArray<ZIMConversationBaseInfoJSONObject>): Deferred<ZIMConversationMarkSetResult> {
        return toDeferred(this.setConversationMark(markType, enable, conversationInfos.map(fun(item): ZIMConversationBaseInfo {
            return ZIMConversationBaseInfo(conversationID = item.conversationID, conversationType = item.conversationType)
        }
        )))
    }
    open suspend fun setConversationNotificationStatusByJs(status: ZIMConversationNotificationStatus, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationNotificationStatusSetResult> {
        return toDeferred(this.setConversationNotificationStatus(status, conversationID, conversationType))
    }
    open suspend fun sendMessageByJs(message: ZIMMessageJSONObject, toConversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSendConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageSentResult> {
        return toDeferred(this.sendMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), toConversationID, conversationType, ZIMMessageSendConfig(priority = config.priority, hasReceipt = config.hasReceipt, isRetrySend = config.isRetrySend, isNotifyMentionedUsers = config.isNotifyMentionedUsers, disableUnreadMessageCount = config.disableUnreadMessageCount, pushConfig = config.pushConfig), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    open suspend fun replyMessageByJs(message: ZIMMessageJSONObject, toOriginalMessage: ZIMMessageJSONObject, config: ZIMMessageSendConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageSentResult> {
        return toDeferred(this.replyMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessage(type = toOriginalMessage.type, extendedData = toOriginalMessage.extendedData, localExtendedData = toOriginalMessage.localExtendedData, mentionedUserIDs = toOriginalMessage.mentionedUserIDs, isMentionAll = toOriginalMessage.isMentionAll, message = toOriginalMessage.message, title = toOriginalMessage.title, summary = toOriginalMessage.summary, messageList = toOriginalMessage.messageList, combineID = toOriginalMessage.combineID, subType = toOriginalMessage.subType, searchedContent = toOriginalMessage.searchedContent, messageInfoList = toOriginalMessage.messageInfoList, fileLocalPath = toOriginalMessage.fileLocalPath, fileDownloadUrl = toOriginalMessage.fileDownloadUrl, fileName = toOriginalMessage.fileName, fileSize = toOriginalMessage.fileSize, fileUID = toOriginalMessage.fileUID, thumbnailDownloadUrl = toOriginalMessage.thumbnailDownloadUrl, thumbnailLocalPath = toOriginalMessage.thumbnailLocalPath, largeImageDownloadUrl = toOriginalMessage.largeImageDownloadUrl, largeImageLocalPath = toOriginalMessage.largeImageLocalPath, originalImageWidth = toOriginalMessage.originalImageWidth, originalImageHeight = toOriginalMessage.originalImageHeight, thumbnailWidth = toOriginalMessage.thumbnailWidth, thumbnailHeight = toOriginalMessage.thumbnailHeight, largeImageWidth = toOriginalMessage.largeImageWidth, largeImageHeight = toOriginalMessage.largeImageHeight, audioDuration = toOriginalMessage.audioDuration, videoDuration = toOriginalMessage.videoDuration, videoFirstFrameDownloadUrl = toOriginalMessage.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = toOriginalMessage.videoFirstFrameLocalPath, videoFirstFrameWidth = toOriginalMessage.videoFirstFrameWidth, videoFirstFrameHeight = toOriginalMessage.videoFirstFrameHeight, revokeType = toOriginalMessage.revokeType, revokeStatus = toOriginalMessage.revokeStatus, revokeTimestamp = toOriginalMessage.revokeTimestamp, operatedUserID = toOriginalMessage.operatedUserID, revokeExtendedData = toOriginalMessage.revokeExtendedData, originalMessageType = toOriginalMessage.originalMessageType, originalTextMessageContent = toOriginalMessage.originalTextMessageContent, event = toOriginalMessage.event, operatedUser = toOriginalMessage.operatedUser, targetUserList = toOriginalMessage.targetUserList, changeInfo = toOriginalMessage.changeInfo, localMessageID = toOriginalMessage.localMessageID, messageID = toOriginalMessage.messageID, senderUserID = toOriginalMessage.senderUserID, timestamp = toOriginalMessage.timestamp, conversationID = toOriginalMessage.conversationID, conversationType = toOriginalMessage.conversationType, direction = toOriginalMessage.direction, sentStatus = toOriginalMessage.sentStatus, orderKey = toOriginalMessage.orderKey, messageSeq = toOriginalMessage.messageSeq, receiptStatus = toOriginalMessage.receiptStatus, reactions = toOriginalMessage.reactions, isUserInserted = toOriginalMessage.isUserInserted, isServerMessage = toOriginalMessage.isServerMessage, isBroadcastMessage = toOriginalMessage.isBroadcastMessage, isGroupTargetedMessage = toOriginalMessage.isGroupTargetedMessage, editorUserID = toOriginalMessage.editorUserID, editedTime = toOriginalMessage.editedTime, pinnedUserID = toOriginalMessage.pinnedUserID, pinnedTime = toOriginalMessage.pinnedTime, rootRepliedCount = toOriginalMessage.rootRepliedCount, repliedInfo = toOriginalMessage.repliedInfo), ZIMMessageSendConfig(priority = config.priority, hasReceipt = config.hasReceipt, isRetrySend = config.isRetrySend, isNotifyMentionedUsers = config.isNotifyMentionedUsers, disableUnreadMessageCount = config.disableUnreadMessageCount, pushConfig = config.pushConfig), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    open suspend fun editMessageByJs(message: ZIMMessageJSONObject, config: ZIMMessageEditConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageEditedResult> {
        return toDeferred(this.editMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageEditConfig(), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    open suspend fun cancelSendingMessageByJs(message: ZIMMessageJSONObject, config: ZIMSendingMessageCancelConfigJSONObject): Deferred<Unit> {
        return toDeferred(this.cancelSendingMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMSendingMessageCancelConfig()))
    }
    open suspend fun downloadMediaFileByJs(message: ZIMMessageJSONObject, fileType: ZIMMediaFileType, config: ZIMMediaDownloadConfigJSONObject, progress: UTSCallback): Deferred<ZIMMediaDownloadedResult> {
        return toDeferred(this.downloadMediaFile(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), fileType, ZIMMediaDownloadConfig(messageInfoIndex = config.messageInfoIndex), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number){
                progress(message, currentFileSize, totalFileSize)
            }
            progress.fnJS
        }
         as (message: ZIMMessage, currentFileSize: Number, totalFileSize: Number) -> Unit))
    }
    open suspend fun importLocalMessagesByJs(folderPath: String, config: ZIMMessageImportConfigJSONObject, progress: UTSCallback): Deferred<Unit> {
        return toDeferred(this.importLocalMessages(folderPath, ZIMMessageImportConfig(), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(importedMessageCount: Number, totalMessageCount: Number){
                progress(importedMessageCount, totalMessageCount)
            }
            progress.fnJS
        }
         as (importedMessageCount: Number, totalMessageCount: Number) -> Unit))
    }
    open suspend fun exportLocalMessagesByJs(folderPath: String, config: ZIMMessageExportConfigJSONObject, progress: UTSCallback): Deferred<Unit> {
        return toDeferred(this.exportLocalMessages(folderPath, ZIMMessageExportConfig(), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(exportedMessageCount: Number, totalMessageCount: Number){
                progress(exportedMessageCount, totalMessageCount)
            }
            progress.fnJS
        }
         as (exportedMessageCount: Number, totalMessageCount: Number) -> Unit))
    }
    open suspend fun deleteMessagesByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfigJSONObject): Deferred<ZIMMessageDeletedResult> {
        return toDeferred(this.deleteMessages(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType, ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    open suspend fun deleteAllMessageByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfigJSONObject): Deferred<ZIMMessageDeletedResult> {
        return toDeferred(this.deleteAllMessage(conversationID, conversationType, ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    open suspend fun queryHistoryMessageByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageQueryConfigJSONObject): Deferred<ZIMMessageQueriedResult> {
        return toDeferred(this.queryHistoryMessage(conversationID, conversationType, ZIMMessageQueryConfig(count = config.count, reverse = config.reverse, nextMessage = config.nextMessage)))
    }
    open suspend fun queryMessagesByJs(messageSeqs: UTSArray<Number>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageQueriedResult> {
        return toDeferred(this.queryMessages(messageSeqs, conversationID, conversationType))
    }
    open suspend fun insertMessageToLocalDBByJs(message: ZIMMessageJSONObject, conversationID: String, conversationType: ZIMConversationType, senderUserID: String): Deferred<ZIMMessageInsertedResult> {
        return toDeferred(this.insertMessageToLocalDB(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), conversationID, conversationType, senderUserID))
    }
    open suspend fun updateMessageLocalExtendedDataByJs(localExtendedData: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageLocalExtendedDataUpdatedResult> {
        return toDeferred(this.updateMessageLocalExtendedData(localExtendedData, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    open suspend fun revokeMessageByJs(message: ZIMMessageJSONObject, config: ZIMMessageRevokeConfigJSONObject): Deferred<ZIMMessageRevokedResult> {
        return toDeferred(this.revokeMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageRevokeConfig(revokeExtendedData = config.revokeExtendedData, pushConfig = config.pushConfig)))
    }
    open suspend fun queryCombineMessageDetailByJs(message: ZIMMessageJSONObject): Deferred<ZIMCombineMessageDetailQueriedResult> {
        return toDeferred(this.queryCombineMessageDetail(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    open suspend fun pinMessageByJs(message: ZIMMessageJSONObject, isPinned: Boolean): Deferred<Unit> {
        return toDeferred(this.pinMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), isPinned))
    }
    open suspend fun queryPinnedMessageListByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMPinnedMessageListQueriedResult> {
        return toDeferred(this.queryPinnedMessageList(conversationID, conversationType))
    }
    open suspend fun sendConversationMessageReceiptReadByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationMessageReceiptReadSentResult> {
        return toDeferred(this.sendConversationMessageReceiptRead(conversationID, conversationType))
    }
    open suspend fun sendMessageReceiptsReadByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageReceiptsReadSentResult> {
        return toDeferred(this.sendMessageReceiptsRead(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType))
    }
    open suspend fun queryMessageReceiptsInfoByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageReceiptsInfoQueriedResult> {
        return toDeferred(this.queryMessageReceiptsInfo(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType))
    }
    open suspend fun queryGroupMessageReceiptReadMemberListByJs(message: ZIMMessageJSONObject, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfigJSONObject): Deferred<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return toDeferred(this.queryGroupMessageReceiptReadMemberList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), groupID, ZIMGroupMessageReceiptMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun queryGroupMessageReceiptUnreadMemberListByJs(message: ZIMMessageJSONObject, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfigJSONObject): Deferred<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return toDeferred(this.queryGroupMessageReceiptUnreadMemberList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), groupID, ZIMGroupMessageReceiptMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun addMessageReactionByJs(reactionType: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageReactionAddedResult> {
        return toDeferred(this.addMessageReaction(reactionType, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    open suspend fun deleteMessageReactionByJs(reactionType: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageReactionDeletedResult> {
        return toDeferred(this.deleteMessageReaction(reactionType, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    open suspend fun queryMessageReactionUserListByJs(message: ZIMMessageJSONObject, config: ZIMMessageReactionUserQueryConfigJSONObject): Deferred<ZIMMessageReactionUserListQueriedResult> {
        return toDeferred(this.queryMessageReactionUserList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageReactionUserQueryConfig(reactionType = config.reactionType, count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun queryMessageRepliedListByJs(message: ZIMMessageJSONObject, config: ZIMMessageRepliedListQueryConfigJSONObject): Deferred<ZIMMessageRepliedListQueriedResult> {
        return toDeferred(this.queryMessageRepliedList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageRepliedListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun createRoomByJs(roomInfo: ZIMRoomInfoJSONObject, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomCreatedResult> {
        return toDeferred(this.createRoom(ZIMRoomInfo(roomID = roomInfo.roomID, roomName = roomInfo.roomName), if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    open suspend fun enterRoomByJs(roomInfo: ZIMRoomInfoJSONObject, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomEnteredResult> {
        return toDeferred(this.enterRoom(ZIMRoomInfo(roomID = roomInfo.roomID, roomName = roomInfo.roomName), if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    open suspend fun switchRoomByJs(fromRoomID: String, toRoomInfo: ZIMRoomInfoJSONObject, isCreateWhenRoomNotExisted: Boolean, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomSwitchedResult> {
        return toDeferred(this.switchRoom(fromRoomID, ZIMRoomInfo(roomID = toRoomInfo.roomID, roomName = toRoomInfo.roomName), isCreateWhenRoomNotExisted, if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    open suspend fun joinRoomByJs(roomID: String): Deferred<ZIMRoomJoinedResult> {
        return toDeferred(this.joinRoom(roomID))
    }
    open suspend fun leaveRoomByJs(roomID: String): Deferred<ZIMRoomLeftResult> {
        return toDeferred(this.leaveRoom(roomID))
    }
    open suspend fun leaveAllRoomByJs(): Deferred<ZIMRoomAllLeftResult> {
        return toDeferred(this.leaveAllRoom())
    }
    open suspend fun queryRoomMembersByJs(userIDs: UTSArray<String>, roomID: String): Deferred<ZIMRoomMembersQueriedResult> {
        return toDeferred(this.queryRoomMembers(userIDs, roomID))
    }
    open suspend fun queryRoomMemberListByJs(roomID: String, config: ZIMRoomMemberQueryConfigJSONObject): Deferred<ZIMRoomMemberQueriedResult> {
        return toDeferred(this.queryRoomMemberList(roomID, ZIMRoomMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun queryRoomOnlineMemberCountByJs(roomID: String): Deferred<ZIMRoomOnlineMemberCountQueriedResult> {
        return toDeferred(this.queryRoomOnlineMemberCount(roomID))
    }
    open suspend fun setRoomAttributesByJs(roomAttributes: UTSJSONObject, roomID: String, config: ZIMRoomAttributesSetConfigJSONObject): Deferred<ZIMRoomAttributesOperatedResult> {
        return toDeferred(this.setRoomAttributes(roomAttributes, roomID, ZIMRoomAttributesSetConfig(isForce = config.isForce, isUpdateOwner = config.isUpdateOwner, isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft)))
    }
    open suspend fun deleteRoomAttributesByJs(keys: UTSArray<String>, roomID: String, config: ZIMRoomAttributesDeleteConfigJSONObject): Deferred<ZIMRoomAttributesOperatedResult> {
        return toDeferred(this.deleteRoomAttributes(keys, roomID, ZIMRoomAttributesDeleteConfig(isForce = config.isForce)))
    }
    open fun beginRoomAttributesBatchOperationByJs(roomID: String, config: ZIMRoomAttributesBatchOperationConfigJSONObject): Unit {
        return this.beginRoomAttributesBatchOperation(roomID, ZIMRoomAttributesBatchOperationConfig(isForce = config.isForce, isUpdateOwner = config.isUpdateOwner, isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft))
    }
    open suspend fun endRoomAttributesBatchOperationByJs(roomID: String): Deferred<ZIMRoomAttributesBatchOperatedResult> {
        return toDeferred(this.endRoomAttributesBatchOperation(roomID))
    }
    open suspend fun queryRoomAllAttributesByJs(roomID: String): Deferred<ZIMRoomAttributesQueriedResult> {
        return toDeferred(this.queryRoomAllAttributes(roomID))
    }
    open suspend fun setRoomMembersAttributesByJs(attributes: UTSJSONObject, userIDs: UTSArray<String>, roomID: String, config: ZIMRoomMemberAttributesSetConfigJSONObject): Deferred<ZIMRoomMembersAttributesOperatedResult> {
        return toDeferred(this.setRoomMembersAttributes(attributes, userIDs, roomID, ZIMRoomMemberAttributesSetConfig(isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft)))
    }
    open suspend fun queryRoomMembersAttributesByJs(userIDs: UTSArray<String>, roomID: String): Deferred<ZIMRoomMembersAttributesQueriedResult> {
        return toDeferred(this.queryRoomMembersAttributes(userIDs, roomID))
    }
    open suspend fun queryRoomMemberAttributesListByJs(roomID: String, config: ZIMRoomMemberAttributesQueryConfigJSONObject): Deferred<ZIMRoomMemberAttributesListQueriedResult> {
        return toDeferred(this.queryRoomMemberAttributesList(roomID, ZIMRoomMemberAttributesQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun createGroupByJs(groupInfo: ZIMGroupInfoJSONObject, userIDs: UTSArray<String>, config: ZIMGroupAdvancedConfigJSONObject?): Deferred<ZIMGroupCreatedResult> {
        return toDeferred(this.createGroup(ZIMGroupInfo(groupID = groupInfo.groupID, groupName = groupInfo.groupName, groupAvatarUrl = groupInfo.groupAvatarUrl), userIDs, if (config != null) {
            ZIMGroupAdvancedConfig(groupNotice = config!!.groupNotice, groupAttributes = config!!.groupAttributes, maxMemberCount = config!!.maxMemberCount, joinMode = config!!.joinMode, inviteMode = config!!.inviteMode, beInviteMode = config!!.beInviteMode)
        } else {
            null
        }
        ))
    }
    open suspend fun joinGroupByJs(groupID: String): Deferred<ZIMGroupJoinedResult> {
        return toDeferred(this.joinGroup(groupID))
    }
    open suspend fun leaveGroupByJs(groupID: String): Deferred<ZIMGroupLeftResult> {
        return toDeferred(this.leaveGroup(groupID))
    }
    open suspend fun dismissGroupByJs(groupID: String): Deferred<ZIMGroupDismissedResult> {
        return toDeferred(this.dismissGroup(groupID))
    }
    open suspend fun queryGroupInfoByJs(groupID: String): Deferred<ZIMGroupInfoQueriedResult> {
        return toDeferred(this.queryGroupInfo(groupID))
    }
    open suspend fun queryGroupListByJs(): Deferred<ZIMGroupListQueriedResult> {
        return toDeferred(this.queryGroupList())
    }
    open suspend fun updateGroupNameByJs(groupName: String, groupID: String): Deferred<ZIMGroupNameUpdatedResult> {
        return toDeferred(this.updateGroupName(groupName, groupID))
    }
    open suspend fun updateGroupAvatarUrlByJs(groupAvatarUrl: String, groupID: String): Deferred<ZIMGroupAvatarUrlUpdatedResult> {
        return toDeferred(this.updateGroupAvatarUrl(groupAvatarUrl, groupID))
    }
    open suspend fun updateGroupNoticeByJs(groupNotice: String, groupID: String): Deferred<ZIMGroupNoticeUpdatedResult> {
        return toDeferred(this.updateGroupNotice(groupNotice, groupID))
    }
    open suspend fun updateGroupAliasByJs(groupAlias: String, groupID: String): Deferred<ZIMGroupAliasUpdatedResult> {
        return toDeferred(this.updateGroupAlias(groupAlias, groupID))
    }
    open suspend fun muteGroupByJs(isMute: Boolean, groupID: String, config: ZIMGroupMuteConfigJSONObject): Deferred<ZIMGroupMutedResult> {
        return toDeferred(this.muteGroup(isMute, groupID, ZIMGroupMuteConfig(mode = config.mode, duration = config.duration, roles = config.roles)))
    }
    open suspend fun setGroupAttributesByJs(groupAttributes: UTSJSONObject, groupID: String): Deferred<ZIMGroupAttributesOperatedResult> {
        return toDeferred(this.setGroupAttributes(groupAttributes, groupID))
    }
    open suspend fun deleteGroupAttributesByJs(keys: UTSArray<String>, groupID: String): Deferred<ZIMGroupAttributesOperatedResult> {
        return toDeferred(this.deleteGroupAttributes(keys, groupID))
    }
    open suspend fun queryGroupAttributesByJs(keys: UTSArray<String>, groupID: String): Deferred<ZIMGroupAttributesQueriedResult> {
        return toDeferred(this.queryGroupAttributes(keys, groupID))
    }
    open suspend fun queryGroupAllAttributesByJs(groupID: String): Deferred<ZIMGroupAttributesQueriedResult> {
        return toDeferred(this.queryGroupAllAttributes(groupID))
    }
    open suspend fun setGroupMemberRoleByJs(role: Number, forUserID: String, groupID: String): Deferred<ZIMGroupMemberRoleUpdatedResult> {
        return toDeferred(this.setGroupMemberRole(role, forUserID, groupID))
    }
    open suspend fun setGroupMemberNicknameByJs(nickname: String, forUserID: String, groupID: String): Deferred<ZIMGroupMemberNicknameUpdatedResult> {
        return toDeferred(this.setGroupMemberNickname(nickname, forUserID, groupID))
    }
    open suspend fun transferGroupOwnerByJs(toUserID: String, groupID: String): Deferred<ZIMGroupOwnerTransferredResult> {
        return toDeferred(this.transferGroupOwner(toUserID, groupID))
    }
    open suspend fun inviteUsersIntoGroupByJs(userIDs: UTSArray<String>, groupID: String): Deferred<ZIMGroupUsersInvitedResult> {
        return toDeferred(this.inviteUsersIntoGroup(userIDs, groupID))
    }
    open suspend fun kickGroupMembersByJs(userIDs: UTSArray<String>, groupID: String): Deferred<ZIMGroupMemberKickedResult> {
        return toDeferred(this.kickGroupMembers(userIDs, groupID))
    }
    open suspend fun queryGroupMemberCountByJs(groupID: String): Deferred<ZIMGroupMemberCountQueriedResult> {
        return toDeferred(this.queryGroupMemberCount(groupID))
    }
    open suspend fun queryGroupMemberInfoByJs(userID: String, groupID: String): Deferred<ZIMGroupMemberInfoQueriedResult> {
        return toDeferred(this.queryGroupMemberInfo(userID, groupID))
    }
    open suspend fun queryGroupMemberListByJs(groupID: String, config: ZIMGroupMemberQueryConfigJSONObject): Deferred<ZIMGroupMemberListQueriedResult> {
        return toDeferred(this.queryGroupMemberList(groupID, ZIMGroupMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun muteGroupMembersByJs(isMute: Boolean, userIDs: UTSArray<String>, groupID: String, config: ZIMGroupMemberMuteConfigJSONObject): Deferred<ZIMGroupMembersMutedResult> {
        return toDeferred(this.muteGroupMembers(isMute, userIDs, groupID, ZIMGroupMemberMuteConfig(duration = config.duration)))
    }
    open suspend fun queryGroupMemberMutedListByJs(groupID: String, config: ZIMGroupMemberQueryConfigJSONObject): Deferred<ZIMGroupMemberMutedListQueriedResult> {
        return toDeferred(this.queryGroupMemberMutedList(groupID, ZIMGroupMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun updateGroupJoinModeByJs(mode: ZIMGroupJoinMode, groupID: String): Deferred<ZIMGroupJoinModeUpdatedResult> {
        return toDeferred(this.updateGroupJoinMode(mode, groupID))
    }
    open suspend fun updateGroupInviteModeByJs(mode: ZIMGroupInviteMode, groupID: String): Deferred<ZIMGroupInviteModeUpdatedResult> {
        return toDeferred(this.updateGroupInviteMode(mode, groupID))
    }
    open suspend fun updateGroupBeInviteModeByJs(mode: ZIMGroupBeInviteMode, groupID: String): Deferred<ZIMGroupBeInviteModeUpdatedResult> {
        return toDeferred(this.updateGroupBeInviteMode(mode, groupID))
    }
    open suspend fun sendGroupJoinApplicationByJs(groupID: String, config: ZIMGroupJoinApplicationSendConfigJSONObject): Deferred<ZIMGroupJoinApplicationSentResult> {
        return toDeferred(this.sendGroupJoinApplication(groupID, ZIMGroupJoinApplicationSendConfig(wording = config.wording, pushConfig = config.pushConfig)))
    }
    open suspend fun acceptGroupJoinApplicationByJs(userID: String, groupID: String, config: ZIMGroupJoinApplicationAcceptConfigJSONObject): Deferred<ZIMGroupJoinApplicationAcceptedResult> {
        return toDeferred(this.acceptGroupJoinApplication(userID, groupID, ZIMGroupJoinApplicationAcceptConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun rejectGroupJoinApplicationByJs(userID: String, groupID: String, config: ZIMGroupJoinApplicationRejectConfigJSONObject): Deferred<ZIMGroupJoinApplicationRejectedResult> {
        return toDeferred(this.rejectGroupJoinApplication(userID, groupID, ZIMGroupJoinApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun sendGroupInviteApplicationsByJs(userIDs: UTSArray<String>, groupID: String, config: ZIMGroupInviteApplicationSendConfigJSONObject): Deferred<ZIMGroupInviteApplicationsSentResult> {
        return toDeferred(this.sendGroupInviteApplications(userIDs, groupID, ZIMGroupInviteApplicationSendConfig(wording = config.wording, pushConfig = config.pushConfig)))
    }
    open suspend fun acceptGroupInviteApplicationByJs(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationAcceptConfigJSONObject): Deferred<ZIMGroupInviteApplicationAcceptedResult> {
        return toDeferred(this.acceptGroupInviteApplication(inviterUserID, groupID, ZIMGroupInviteApplicationAcceptConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun rejectGroupInviteApplicationByJs(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationRejectConfigJSONObject): Deferred<ZIMGroupInviteApplicationRejectedResult> {
        return toDeferred(this.rejectGroupInviteApplication(inviterUserID, groupID, ZIMGroupInviteApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun queryGroupApplicationListByJs(config: ZIMGroupApplicationListQueryConfigJSONObject): Deferred<ZIMGroupApplicationListQueriedResult> {
        return toDeferred(this.queryGroupApplicationList(ZIMGroupApplicationListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun callInviteByJs(invitees: UTSArray<String>, config: ZIMCallInviteConfigJSONObject): Deferred<ZIMCallInvitationSentResult> {
        return toDeferred(this.callInvite(invitees, ZIMCallInviteConfig(mode = config.mode, timeout = config.timeout, extendedData = config.extendedData, enableNotReceivedCheck = config.enableNotReceivedCheck, pushConfig = config.pushConfig)))
    }
    open suspend fun callCancelByJs(invitees: UTSArray<String>, callID: String, config: ZIMCallCancelConfigJSONObject): Deferred<ZIMCallCancelSentResult> {
        return toDeferred(this.callCancel(invitees, callID, ZIMCallCancelConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    open suspend fun callAcceptByJs(callID: String, config: ZIMCallAcceptConfigJSONObject): Deferred<ZIMCallAcceptanceSentResult> {
        return toDeferred(this.callAccept(callID, ZIMCallAcceptConfig(extendedData = config.extendedData)))
    }
    open suspend fun callRejectByJs(callID: String, config: ZIMCallRejectConfigJSONObject): Deferred<ZIMCallRejectionSentResult> {
        return toDeferred(this.callReject(callID, ZIMCallRejectConfig(extendedData = config.extendedData)))
    }
    open suspend fun callingInviteByJs(invitees: UTSArray<String>, callID: String, config: ZIMCallingInviteConfigJSONObject): Deferred<ZIMCallingInvitationSentResult> {
        return toDeferred(this.callingInvite(invitees, callID, ZIMCallingInviteConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun callJoinByJs(callID: String, config: ZIMCallJoinConfigJSONObject): Deferred<ZIMCallJoinSentResult> {
        return toDeferred(this.callJoin(callID, ZIMCallJoinConfig(extendedData = config.extendedData)))
    }
    open suspend fun callQuitByJs(callID: String, config: ZIMCallQuitConfigJSONObject): Deferred<ZIMCallQuitSentResult> {
        return toDeferred(this.callQuit(callID, ZIMCallQuitConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    open suspend fun callEndByJs(callID: String, config: ZIMCallEndConfigJSONObject): Deferred<ZIMCallEndSentResult> {
        return toDeferred(this.callEnd(callID, ZIMCallEndConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    open suspend fun queryCallInvitationListByJs(config: ZIMCallInvitationQueryConfigJSONObject): Deferred<ZIMCallInvitationListQueriedResult> {
        return toDeferred(this.queryCallInvitationList(ZIMCallInvitationQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun searchLocalConversationsByJs(config: ZIMConversationSearchConfigJSONObject): Deferred<ZIMConversationsSearchedResult> {
        return toDeferred(this.searchLocalConversations(ZIMConversationSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, totalConversationCount = config.totalConversationCount, conversationMessageCount = config.conversationMessageCount, nextFlag = config.nextFlag)))
    }
    open suspend fun searchLocalMessagesByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSearchConfigJSONObject): Deferred<ZIMMessagesSearchedResult> {
        return toDeferred(this.searchLocalMessages(conversationID, conversationType, ZIMMessageSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, order = config.order, count = config.count, nextMessage = config.nextMessage)))
    }
    open suspend fun searchGlobalLocalMessagesByJs(config: ZIMMessageSearchConfigJSONObject): Deferred<ZIMMessagesGlobalSearchedResult> {
        return toDeferred(this.searchGlobalLocalMessages(ZIMMessageSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, order = config.order, count = config.count, nextMessage = config.nextMessage)))
    }
    open suspend fun searchLocalGroupsByJs(config: ZIMGroupSearchConfigJSONObject): Deferred<ZIMGroupsSearchedResult> {
        return toDeferred(this.searchLocalGroups(ZIMGroupSearchConfig(keywords = config.keywords, isAlsoMatchGroupMemberUserName = config.isAlsoMatchGroupMemberUserName, isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname, count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun searchLocalGroupMembersByJs(groupID: String, config: ZIMGroupMemberSearchConfigJSONObject): Deferred<ZIMGroupMembersSearchedResult> {
        return toDeferred(this.searchLocalGroupMembers(groupID, ZIMGroupMemberSearchConfig(keywords = config.keywords, isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname, count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun searchLocalFriendsByJs(config: ZIMFriendSearchConfigJSONObject): Deferred<ZIMFriendsSearchedResult> {
        return toDeferred(this.searchLocalFriends(ZIMFriendSearchConfig(keywords = config.keywords, isAlsoMatchFriendAlias = config.isAlsoMatchFriendAlias, count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun addFriendByJs(userID: String, config: ZIMFriendAddConfigJSONObject): Deferred<ZIMFriendAddedResult> {
        return toDeferred(this.addFriend(userID, ZIMFriendAddConfig(wording = config.wording, friendAlias = config.friendAlias, friendAttributes = config.friendAttributes)))
    }
    open suspend fun deleteFriendsByJs(userIDs: UTSArray<String>, config: ZIMFriendDeleteConfigJSONObject): Deferred<ZIMFriendsDeletedResult> {
        return toDeferred(this.deleteFriends(userIDs, ZIMFriendDeleteConfig(type = config.type)))
    }
    open suspend fun checkFriendsRelationByJs(userIDs: UTSArray<String>, config: ZIMFriendRelationCheckConfigJSONObject): Deferred<ZIMFriendsRelationCheckedResult> {
        return toDeferred(this.checkFriendsRelation(userIDs, ZIMFriendRelationCheckConfig(type = config.type)))
    }
    open suspend fun updateFriendAliasByJs(friendAlias: String, userID: String): Deferred<ZIMFriendAliasUpdatedResult> {
        return toDeferred(this.updateFriendAlias(friendAlias, userID))
    }
    open suspend fun updateFriendAttributesByJs(friendAttributes: UTSJSONObject, userID: String): Deferred<ZIMFriendAttributesUpdatedResult> {
        return toDeferred(this.updateFriendAttributes(friendAttributes, userID))
    }
    open suspend fun queryFriendsInfoByJs(userIDs: UTSArray<String>): Deferred<ZIMFriendsInfoQueriedResult> {
        return toDeferred(this.queryFriendsInfo(userIDs))
    }
    open suspend fun queryFriendListByJs(config: ZIMFriendListQueryConfigJSONObject): Deferred<ZIMFriendListQueriedResult> {
        return toDeferred(this.queryFriendList(ZIMFriendListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun sendFriendApplicationByJs(userID: String, config: ZIMFriendApplicationSendConfigJSONObject): Deferred<ZIMFriendApplicationSentResult> {
        return toDeferred(this.sendFriendApplication(userID, ZIMFriendApplicationSendConfig(wording = config.wording, friendAlias = config.friendAlias, friendAttributes = config.friendAttributes, pushConfig = config.pushConfig)))
    }
    open suspend fun acceptFriendApplicationByJs(userID: String, config: ZIMFriendApplicationAcceptConfigJSONObject): Deferred<ZIMFriendApplicationAcceptedResult> {
        return toDeferred(this.acceptFriendApplication(userID, ZIMFriendApplicationAcceptConfig(friendAlias = config.friendAlias, friendAttributes = config.friendAttributes, pushConfig = config.pushConfig)))
    }
    open suspend fun rejectFriendApplicationByJs(userID: String, config: ZIMFriendApplicationRejectConfigJSONObject): Deferred<ZIMFriendApplicationRejectedResult> {
        return toDeferred(this.rejectFriendApplication(userID, ZIMFriendApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    open suspend fun queryFriendApplicationListByJs(config: ZIMFriendApplicationListQueryConfigJSONObject): Deferred<ZIMFriendApplicationListQueriedResult> {
        return toDeferred(this.queryFriendApplicationList(ZIMFriendApplicationListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open suspend fun addUsersToBlacklistByJs(userIDs: UTSArray<String>): Deferred<ZIMBlacklistUsersAddedResult> {
        return toDeferred(this.addUsersToBlacklist(userIDs))
    }
    open suspend fun removeUsersFromBlacklistByJs(userIDs: UTSArray<String>): Deferred<ZIMBlacklistUsersRemovedResult> {
        return toDeferred(this.removeUsersFromBlacklist(userIDs))
    }
    open suspend fun checkUserIsInBlacklistByJs(userID: String): Deferred<ZIMBlacklistCheckedResult> {
        return toDeferred(this.checkUserIsInBlacklist(userID))
    }
    open suspend fun queryBlacklistByJs(config: ZIMBlacklistQueryConfigJSONObject): Deferred<ZIMBlacklistQueriedResult> {
        return toDeferred(this.queryBlacklist(ZIMBlacklistQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    open fun onErrorByJs(callback: UTSCallback?): Unit {
        return this.onError(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(error: ZIMError){
                    callback(error)
                }
                callback.fnJS
            }
             as (error: ZIMError) -> Unit
        }
        )
    }
    open fun onConnectionStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onConnectionStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConnectionStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConnectionStateChangedResult) -> Unit
        }
        )
    }
    open fun onTokenWillExpireByJs(callback: UTSCallback?): Unit {
        return this.onTokenWillExpire(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfTokenWillExpireResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfTokenWillExpireResult) -> Unit
        }
        )
    }
    open fun onUserInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onUserInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserInfoUpdatedResult) -> Unit
        }
        )
    }
    open fun onUserStatusUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onUserStatusUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserStatusUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserStatusUpdatedResult) -> Unit
        }
        )
    }
    open fun onUserRuleUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onUserRuleUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserRuleUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserRuleUpdatedResult) -> Unit
        }
        )
    }
    open fun onConversationsAllDeletedByJs(callback: UTSCallback?): Unit {
        return this.onConversationsAllDeleted(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationsAllDeletedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationsAllDeletedResult) -> Unit
        }
        )
    }
    open fun onConversationChangedByJs(callback: UTSCallback?): Unit {
        return this.onConversationChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationChangedResult) -> Unit
        }
        )
    }
    open fun onConversationSyncStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onConversationSyncStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationSyncStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationSyncStateChangedResult) -> Unit
        }
        )
    }
    open fun onConversationTotalUnreadMessageCountUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onConversationTotalUnreadMessageCountUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult) -> Unit
        }
        )
    }
    open fun onConversationMessageReceiptChangedByJs(callback: UTSCallback?): Unit {
        return this.onConversationMessageReceiptChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReceiptChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReceiptChangedResult) -> Unit
        }
        )
    }
    open fun onMessageRevokeReceivedByJs(callback: UTSCallback?): Unit {
        return this.onMessageRevokeReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRevokeReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRevokeReceivedResult) -> Unit
        }
        )
    }
    open fun onMessageReceiptChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessageReceiptChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReceiptChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReceiptChangedResult) -> Unit
        }
        )
    }
    open fun onMessageReactionsChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessageReactionsChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReactionsChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReactionsChangedResult) -> Unit
        }
        )
    }
    open fun onMessageRepliedCountChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessageRepliedCountChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRepliedCountChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRepliedCountChangedResult) -> Unit
        }
        )
    }
    open fun onMessageRepliedInfoChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessageRepliedInfoChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRepliedInfoChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRepliedInfoChangedResult) -> Unit
        }
        )
    }
    open fun onMessagePinStatusChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessagePinStatusChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessagePinStatusChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessagePinStatusChangedResult) -> Unit
        }
        )
    }
    open fun onMessageDeletedByJs(callback: UTSCallback?): Unit {
        return this.onMessageDeleted(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageDeletedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageDeletedResult) -> Unit
        }
        )
    }
    open fun onMessageEditedByJs(callback: UTSCallback?): Unit {
        return this.onMessageEdited(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageEditedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageEditedResult) -> Unit
        }
        )
    }
    open fun onMessageSentStatusChangedByJs(callback: UTSCallback?): Unit {
        return this.onMessageSentStatusChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageSentStatusChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageSentStatusChangedResult) -> Unit
        }
        )
    }
    open fun onBroadcastMessageReceivedByJs(callback: UTSCallback?): Unit {
        return this.onBroadcastMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfBroadcastMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfBroadcastMessageReceivedResult) -> Unit
        }
        )
    }
    open fun onPeerMessageReceivedByJs(callback: UTSCallback?): Unit {
        return this.onPeerMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    open fun onGroupMessageReceivedByJs(callback: UTSCallback?): Unit {
        return this.onGroupMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    open fun onRoomMessageReceivedByJs(callback: UTSCallback?): Unit {
        return this.onRoomMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    open fun onRoomStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onRoomStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomStateChangedResult) -> Unit
        }
        )
    }
    open fun onRoomMemberJoinedByJs(callback: UTSCallback?): Unit {
        return this.onRoomMemberJoined(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMemberChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMemberChangedResult) -> Unit
        }
        )
    }
    open fun onRoomMemberLeftByJs(callback: UTSCallback?): Unit {
        return this.onRoomMemberLeft(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMemberChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMemberChangedResult) -> Unit
        }
        )
    }
    open fun onRoomAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onRoomAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit
        }
        )
    }
    open fun onRoomAttributesBatchUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onRoomAttributesBatchUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit
        }
        )
    }
    open fun onRoomMemberAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onRoomMemberAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMembersAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMembersAttributesUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onGroupStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupStateChangedResult) -> Unit
        }
        )
    }
    open fun onGroupNameUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupNameUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupNameUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupNameUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupAvatarUrlUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupAvatarUrlUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAvatarUrlUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAvatarUrlUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupNoticeUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupNoticeUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupNoticeUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupNoticeUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupAliasUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupAliasUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAliasUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAliasUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAttributesUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupMutedInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupMutedInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMutedInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMutedInfoUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupVerifyInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupVerifyInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupVerifyInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupVerifyInfoUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupApplicationListChangedByJs(callback: UTSCallback?): Unit {
        return this.onGroupApplicationListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupApplicationListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupApplicationListChangedResult) -> Unit
        }
        )
    }
    open fun onGroupApplicationUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupApplicationUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupApplicationUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupApplicationUpdatedResult) -> Unit
        }
        )
    }
    open fun onGroupMemberStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onGroupMemberStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMemberStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMemberStateChangedResult) -> Unit
        }
        )
    }
    open fun onGroupMemberInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onGroupMemberInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMemberInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMemberInfoUpdatedResult) -> Unit
        }
        )
    }
    open fun onCallInvitationCreatedByJs(callback: UTSCallback?): Unit {
        return this.onCallInvitationCreated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationCreatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationCreatedResult) -> Unit
        }
        )
    }
    open fun onCallInvitationReceivedByJs(callback: UTSCallback?): Unit {
        return this.onCallInvitationReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationReceivedResult) -> Unit
        }
        )
    }
    open fun onCallInvitationCancelledByJs(callback: UTSCallback?): Unit {
        return this.onCallInvitationCancelled(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationCancelledResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationCancelledResult) -> Unit
        }
        )
    }
    open fun onCallInvitationTimeoutByJs(callback: UTSCallback?): Unit {
        return this.onCallInvitationTimeout(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationTimeoutResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationTimeoutResult) -> Unit
        }
        )
    }
    open fun onCallInvitationEndedByJs(callback: UTSCallback?): Unit {
        return this.onCallInvitationEnded(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationEndedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationEndedResult) -> Unit
        }
        )
    }
    open fun onCallUserStateChangedByJs(callback: UTSCallback?): Unit {
        return this.onCallUserStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallUserStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallUserStateChangedResult) -> Unit
        }
        )
    }
    open fun onBlacklistChangedByJs(callback: UTSCallback?): Unit {
        return this.onBlacklistChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfBlacklistChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfBlacklistChangedResult) -> Unit
        }
        )
    }
    open fun onFriendListChangedByJs(callback: UTSCallback?): Unit {
        return this.onFriendListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendListChangedResult) -> Unit
        }
        )
    }
    open fun onFriendInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onFriendInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendInfoUpdatedResult) -> Unit
        }
        )
    }
    open fun onFriendApplicationListChangedByJs(callback: UTSCallback?): Unit {
        return this.onFriendApplicationListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendApplicationListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendApplicationListChangedResult) -> Unit
        }
        )
    }
    open fun onFriendApplicationUpdatedByJs(callback: UTSCallback?): Unit {
        return this.onFriendApplicationUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendApplicationUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendApplicationUpdatedResult) -> Unit
        }
        )
    }
    companion object {
        fun setLogConfigByJs(config: ZIMLogConfigJSONObject): Unit {
            return ZIM.setLogConfig(ZIMLogConfig(logPath = config.logPath, logSize = config.logSize, logLevel = config.logLevel))
        }
        fun setCacheConfigByJs(config: ZIMCacheConfigJSONObject): Unit {
            return ZIM.setCacheConfig(ZIMCacheConfig(cachePath = config.cachePath))
        }
        fun setAdvancedConfigByJs(key: String, value: String): Unit {
            return ZIM.setAdvancedConfig(key, value)
        }
        fun setGeofencingConfigByJs(areaList: UTSArray<Number>, type: ZIMGeofencingType): Boolean {
            return ZIM.setGeofencingConfig(areaList, type)
        }
        fun getVersionByJs(): String {
            return ZIM.getVersion()
        }
        fun createByJs(appConfig: ZIMAppConfigJSONObject): Int {
            val ins = ZIM.create(ZIMAppConfig(appID = appConfig.appID, appSign = appConfig.appSign))
            return UTSBridge.registerJavaScriptClassInstance(IZIMByJsProxy(ins))
        }
        fun getInstanceByJs(): Int {
            val ins = ZIM.getInstance()
            return UTSBridge.registerJavaScriptClassInstance(IZIMByJsProxy(ins))
        }
    }
}
open class IZIMByJsProxy {
    open lateinit var __instance: IZIM
    constructor(ins: IZIM){
        __instance = ins
    }
    public open fun destroyByJs(): Unit {
        return __instance.destroy()
    }
    public open suspend fun uploadLogByJs(): Deferred<Unit> {
        return toDeferred(__instance.uploadLog())
    }
    public open suspend fun queryLocalFileCacheByJs(config: ZIMFileCacheQueryConfigJSONObject): Deferred<ZIMFileCacheQueriedResult> {
        return toDeferred(__instance.queryLocalFileCache(ZIMFileCacheQueryConfig(endTime = config.endTime)))
    }
    public open suspend fun clearLocalFileCacheByJs(config: ZIMFileCacheClearConfigJSONObject): Deferred<Unit> {
        return toDeferred(__instance.clearLocalFileCache(ZIMFileCacheClearConfig(endTime = config.endTime)))
    }
    public open suspend fun loginByJs(userID: String, config: ZIMLoginConfigJSONObject): Deferred<Unit> {
        return toDeferred(__instance.login(userID, ZIMLoginConfig(token = config.token, userName = config.userName, customStatus = config.customStatus, isOfflineLogin = config.isOfflineLogin)))
    }
    public open fun logoutByJs(): Unit {
        return __instance.logout()
    }
    public open suspend fun renewTokenByJs(token: String): Deferred<ZIMTokenRenewedResult> {
        return toDeferred(__instance.renewToken(token))
    }
    public open suspend fun updateUserNameByJs(userName: String): Deferred<ZIMUserNameUpdatedResult> {
        return toDeferred(__instance.updateUserName(userName))
    }
    public open suspend fun updateUserAvatarUrlByJs(userAvatarUrl: String): Deferred<ZIMUserAvatarUrlUpdatedResult> {
        return toDeferred(__instance.updateUserAvatarUrl(userAvatarUrl))
    }
    public open suspend fun updateUserExtendedDataByJs(extendedData: String): Deferred<ZIMUserExtendedDataUpdatedResult> {
        return toDeferred(__instance.updateUserExtendedData(extendedData))
    }
    public open suspend fun updateUserCustomStatusByJs(customStatus: String): Deferred<ZIMUserCustomStatusUpdatedResult> {
        return toDeferred(__instance.updateUserCustomStatus(customStatus))
    }
    public open suspend fun updateUserOfflinePushRuleByJs(offlinePushRule: ZIMUserOfflinePushRuleJSONObject): Deferred<ZIMUserOfflinePushRuleUpdatedResult> {
        return toDeferred(__instance.updateUserOfflinePushRule(ZIMUserOfflinePushRule(onlinePlatforms = offlinePushRule.onlinePlatforms, notToReceiveOfflinePushPlatforms = offlinePushRule.notToReceiveOfflinePushPlatforms)))
    }
    public open suspend fun querySelfUserInfoByJs(): Deferred<ZIMSelfUserInfoQueriedResult> {
        return toDeferred(__instance.querySelfUserInfo())
    }
    public open suspend fun queryUsersInfoByJs(userIDs: UTSArray<String>, config: ZIMUsersInfoQueryConfigJSONObject): Deferred<ZIMUsersInfoQueriedResult> {
        return toDeferred(__instance.queryUsersInfo(userIDs, ZIMUsersInfoQueryConfig(isQueryFromServer = config.isQueryFromServer)))
    }
    public open suspend fun subscribeUsersStatusByJs(userIDs: UTSArray<String>, config: ZIMUserStatusSubscribeConfigJSONObject): Deferred<ZIMUsersStatusSubscribedResult> {
        return toDeferred(__instance.subscribeUsersStatus(userIDs, ZIMUserStatusSubscribeConfig(subscriptionDuration = config.subscriptionDuration)))
    }
    public open suspend fun unsubscribeUsersStatusByJs(userIDs: UTSArray<String>): Deferred<ZIMUsersStatusUnsubscribedResult> {
        return toDeferred(__instance.unsubscribeUsersStatus(userIDs))
    }
    public open suspend fun queryUsersStatusByJs(userIDs: UTSArray<String>): Deferred<ZIMUsersStatusQueriedResult> {
        return toDeferred(__instance.queryUsersStatus(userIDs))
    }
    public open suspend fun querySubscribedUserStatusListByJs(config: ZIMSubscribedUserStatusQueryConfigJSONObject): Deferred<ZIMSubscribedUserStatusListQueriedResult> {
        return toDeferred(__instance.querySubscribedUserStatusList(ZIMSubscribedUserStatusQueryConfig(userIDs = config.userIDs)))
    }
    public open suspend fun queryConversationByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationQueriedResult> {
        return toDeferred(__instance.queryConversation(conversationID, conversationType))
    }
    public open suspend fun queryConversationListByJs(config: ZIMConversationQueryConfigJSONObject, option: ZIMConversationFilterOptionJSONObject?): Deferred<ZIMConversationListQueriedResult> {
        return toDeferred(__instance.queryConversationList(ZIMConversationQueryConfig(count = config.count, nextConversation = config.nextConversation), if (option != null) {
            ZIMConversationFilterOption(marks = option!!.marks, conversationTypes = option!!.conversationTypes, isOnlyUnreadConversation = option!!.isOnlyUnreadConversation, pinnedFilter = option!!.pinnedFilter)
        } else {
            null
        }
        ))
    }
    public open suspend fun queryConversationPinnedListByJs(config: ZIMConversationQueryConfigJSONObject): Deferred<ZIMConversationPinnedListQueriedResult> {
        return toDeferred(__instance.queryConversationPinnedList(ZIMConversationQueryConfig(count = config.count, nextConversation = config.nextConversation)))
    }
    public open suspend fun queryConversationTotalUnreadMessageCountByJs(config: ZIMConversationTotalUnreadMessageCountQueryConfigJSONObject): Deferred<ZIMConversationTotalUnreadMessageCountQueriedResult> {
        return toDeferred(__instance.queryConversationTotalUnreadMessageCount(ZIMConversationTotalUnreadMessageCountQueryConfig(marks = config.marks, conversationTypes = config.conversationTypes)))
    }
    public open suspend fun deleteConversationByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMConversationDeleteConfigJSONObject): Deferred<ZIMConversationDeletedResult> {
        return toDeferred(__instance.deleteConversation(conversationID, conversationType, ZIMConversationDeleteConfig(isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation)))
    }
    public open suspend fun deleteAllConversationsByJs(config: ZIMConversationDeleteConfigJSONObject): Deferred<Unit> {
        return toDeferred(__instance.deleteAllConversations(ZIMConversationDeleteConfig(isAlsoDeleteServerConversation = config.isAlsoDeleteServerConversation)))
    }
    public open suspend fun deleteAllConversationMessagesByJs(config: ZIMMessageDeleteConfigJSONObject): Deferred<Unit> {
        return toDeferred(__instance.deleteAllConversationMessages(ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    public open suspend fun clearConversationUnreadMessageCountByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationUnreadMessageCountClearedResult> {
        return toDeferred(__instance.clearConversationUnreadMessageCount(conversationID, conversationType))
    }
    public open suspend fun clearConversationTotalUnreadMessageCountByJs(): Deferred<Unit> {
        return toDeferred(__instance.clearConversationTotalUnreadMessageCount())
    }
    public open suspend fun updateConversationPinnedStateByJs(isPinned: Boolean, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationPinnedStateUpdatedResult> {
        return toDeferred(__instance.updateConversationPinnedState(isPinned, conversationID, conversationType))
    }
    public open suspend fun setConversationDraftByJs(draft: String, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationDraftSetResult> {
        return toDeferred(__instance.setConversationDraft(draft, conversationID, conversationType))
    }
    public open suspend fun setConversationMarkByJs(markType: Number, enable: Boolean, conversationInfos: UTSArray<ZIMConversationBaseInfoJSONObject>): Deferred<ZIMConversationMarkSetResult> {
        return toDeferred(__instance.setConversationMark(markType, enable, conversationInfos.map(fun(item): ZIMConversationBaseInfo {
            return ZIMConversationBaseInfo(conversationID = item.conversationID, conversationType = item.conversationType)
        }
        )))
    }
    public open suspend fun setConversationNotificationStatusByJs(status: ZIMConversationNotificationStatus, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationNotificationStatusSetResult> {
        return toDeferred(__instance.setConversationNotificationStatus(status, conversationID, conversationType))
    }
    public open suspend fun sendMessageByJs(message: ZIMMessageJSONObject, toConversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSendConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageSentResult> {
        return toDeferred(__instance.sendMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), toConversationID, conversationType, ZIMMessageSendConfig(priority = config.priority, hasReceipt = config.hasReceipt, isRetrySend = config.isRetrySend, isNotifyMentionedUsers = config.isNotifyMentionedUsers, disableUnreadMessageCount = config.disableUnreadMessageCount, pushConfig = config.pushConfig), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    public open suspend fun replyMessageByJs(message: ZIMMessageJSONObject, toOriginalMessage: ZIMMessageJSONObject, config: ZIMMessageSendConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageSentResult> {
        return toDeferred(__instance.replyMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessage(type = toOriginalMessage.type, extendedData = toOriginalMessage.extendedData, localExtendedData = toOriginalMessage.localExtendedData, mentionedUserIDs = toOriginalMessage.mentionedUserIDs, isMentionAll = toOriginalMessage.isMentionAll, message = toOriginalMessage.message, title = toOriginalMessage.title, summary = toOriginalMessage.summary, messageList = toOriginalMessage.messageList, combineID = toOriginalMessage.combineID, subType = toOriginalMessage.subType, searchedContent = toOriginalMessage.searchedContent, messageInfoList = toOriginalMessage.messageInfoList, fileLocalPath = toOriginalMessage.fileLocalPath, fileDownloadUrl = toOriginalMessage.fileDownloadUrl, fileName = toOriginalMessage.fileName, fileSize = toOriginalMessage.fileSize, fileUID = toOriginalMessage.fileUID, thumbnailDownloadUrl = toOriginalMessage.thumbnailDownloadUrl, thumbnailLocalPath = toOriginalMessage.thumbnailLocalPath, largeImageDownloadUrl = toOriginalMessage.largeImageDownloadUrl, largeImageLocalPath = toOriginalMessage.largeImageLocalPath, originalImageWidth = toOriginalMessage.originalImageWidth, originalImageHeight = toOriginalMessage.originalImageHeight, thumbnailWidth = toOriginalMessage.thumbnailWidth, thumbnailHeight = toOriginalMessage.thumbnailHeight, largeImageWidth = toOriginalMessage.largeImageWidth, largeImageHeight = toOriginalMessage.largeImageHeight, audioDuration = toOriginalMessage.audioDuration, videoDuration = toOriginalMessage.videoDuration, videoFirstFrameDownloadUrl = toOriginalMessage.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = toOriginalMessage.videoFirstFrameLocalPath, videoFirstFrameWidth = toOriginalMessage.videoFirstFrameWidth, videoFirstFrameHeight = toOriginalMessage.videoFirstFrameHeight, revokeType = toOriginalMessage.revokeType, revokeStatus = toOriginalMessage.revokeStatus, revokeTimestamp = toOriginalMessage.revokeTimestamp, operatedUserID = toOriginalMessage.operatedUserID, revokeExtendedData = toOriginalMessage.revokeExtendedData, originalMessageType = toOriginalMessage.originalMessageType, originalTextMessageContent = toOriginalMessage.originalTextMessageContent, event = toOriginalMessage.event, operatedUser = toOriginalMessage.operatedUser, targetUserList = toOriginalMessage.targetUserList, changeInfo = toOriginalMessage.changeInfo, localMessageID = toOriginalMessage.localMessageID, messageID = toOriginalMessage.messageID, senderUserID = toOriginalMessage.senderUserID, timestamp = toOriginalMessage.timestamp, conversationID = toOriginalMessage.conversationID, conversationType = toOriginalMessage.conversationType, direction = toOriginalMessage.direction, sentStatus = toOriginalMessage.sentStatus, orderKey = toOriginalMessage.orderKey, messageSeq = toOriginalMessage.messageSeq, receiptStatus = toOriginalMessage.receiptStatus, reactions = toOriginalMessage.reactions, isUserInserted = toOriginalMessage.isUserInserted, isServerMessage = toOriginalMessage.isServerMessage, isBroadcastMessage = toOriginalMessage.isBroadcastMessage, isGroupTargetedMessage = toOriginalMessage.isGroupTargetedMessage, editorUserID = toOriginalMessage.editorUserID, editedTime = toOriginalMessage.editedTime, pinnedUserID = toOriginalMessage.pinnedUserID, pinnedTime = toOriginalMessage.pinnedTime, rootRepliedCount = toOriginalMessage.rootRepliedCount, repliedInfo = toOriginalMessage.repliedInfo), ZIMMessageSendConfig(priority = config.priority, hasReceipt = config.hasReceipt, isRetrySend = config.isRetrySend, isNotifyMentionedUsers = config.isNotifyMentionedUsers, disableUnreadMessageCount = config.disableUnreadMessageCount, pushConfig = config.pushConfig), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    public open suspend fun editMessageByJs(message: ZIMMessageJSONObject, config: ZIMMessageEditConfigJSONObject, notification: ZIMMessageSendNotificationJSONObject?): Deferred<ZIMMessageEditedResult> {
        return toDeferred(__instance.editMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageEditConfig(), if (notification != null) {
            ZIMMessageSendNotification(onMessageAttached = fun(message: ZIMMessage): Unit {
                notification!!.onMessageAttached(message)
            }, onMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number): Unit {
                notification!!.onMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize)
            }, onMultipleMediaUploadingProgress = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number, messageInfoIndex: Number, currentIndexFileSize: Number, totalIndexFileSize: Number): Unit {
                notification!!.onMultipleMediaUploadingProgress?.invoke(message, currentFileSize, totalFileSize, messageInfoIndex, currentIndexFileSize, totalIndexFileSize)
            })
        } else {
            null
        }
        ))
    }
    public open suspend fun cancelSendingMessageByJs(message: ZIMMessageJSONObject, config: ZIMSendingMessageCancelConfigJSONObject): Deferred<Unit> {
        return toDeferred(__instance.cancelSendingMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMSendingMessageCancelConfig()))
    }
    public open suspend fun downloadMediaFileByJs(message: ZIMMessageJSONObject, fileType: ZIMMediaFileType, config: ZIMMediaDownloadConfigJSONObject, progress: UTSCallback): Deferred<ZIMMediaDownloadedResult> {
        return toDeferred(__instance.downloadMediaFile(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), fileType, ZIMMediaDownloadConfig(messageInfoIndex = config.messageInfoIndex), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(message: ZIMMessage, currentFileSize: Number, totalFileSize: Number){
                progress(message, currentFileSize, totalFileSize)
            }
            progress.fnJS
        }
         as (message: ZIMMessage, currentFileSize: Number, totalFileSize: Number) -> Unit))
    }
    public open suspend fun importLocalMessagesByJs(folderPath: String, config: ZIMMessageImportConfigJSONObject, progress: UTSCallback): Deferred<Unit> {
        return toDeferred(__instance.importLocalMessages(folderPath, ZIMMessageImportConfig(), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(importedMessageCount: Number, totalMessageCount: Number){
                progress(importedMessageCount, totalMessageCount)
            }
            progress.fnJS
        }
         as (importedMessageCount: Number, totalMessageCount: Number) -> Unit))
    }
    public open suspend fun exportLocalMessagesByJs(folderPath: String, config: ZIMMessageExportConfigJSONObject, progress: UTSCallback): Deferred<Unit> {
        return toDeferred(__instance.exportLocalMessages(folderPath, ZIMMessageExportConfig(), if (progress.fnJS != null) {
            progress.fnJS
        } else {
            progress.fnJS = fun(exportedMessageCount: Number, totalMessageCount: Number){
                progress(exportedMessageCount, totalMessageCount)
            }
            progress.fnJS
        }
         as (exportedMessageCount: Number, totalMessageCount: Number) -> Unit))
    }
    public open suspend fun deleteMessagesByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfigJSONObject): Deferred<ZIMMessageDeletedResult> {
        return toDeferred(__instance.deleteMessages(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType, ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    public open suspend fun deleteAllMessageByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageDeleteConfigJSONObject): Deferred<ZIMMessageDeletedResult> {
        return toDeferred(__instance.deleteAllMessage(conversationID, conversationType, ZIMMessageDeleteConfig(isAlsoDeleteServerMessage = config.isAlsoDeleteServerMessage)))
    }
    public open suspend fun queryHistoryMessageByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageQueryConfigJSONObject): Deferred<ZIMMessageQueriedResult> {
        return toDeferred(__instance.queryHistoryMessage(conversationID, conversationType, ZIMMessageQueryConfig(count = config.count, reverse = config.reverse, nextMessage = config.nextMessage)))
    }
    public open suspend fun queryMessagesByJs(messageSeqs: UTSArray<Number>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageQueriedResult> {
        return toDeferred(__instance.queryMessages(messageSeqs, conversationID, conversationType))
    }
    public open suspend fun insertMessageToLocalDBByJs(message: ZIMMessageJSONObject, conversationID: String, conversationType: ZIMConversationType, senderUserID: String): Deferred<ZIMMessageInsertedResult> {
        return toDeferred(__instance.insertMessageToLocalDB(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), conversationID, conversationType, senderUserID))
    }
    public open suspend fun updateMessageLocalExtendedDataByJs(localExtendedData: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageLocalExtendedDataUpdatedResult> {
        return toDeferred(__instance.updateMessageLocalExtendedData(localExtendedData, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    public open suspend fun revokeMessageByJs(message: ZIMMessageJSONObject, config: ZIMMessageRevokeConfigJSONObject): Deferred<ZIMMessageRevokedResult> {
        return toDeferred(__instance.revokeMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageRevokeConfig(revokeExtendedData = config.revokeExtendedData, pushConfig = config.pushConfig)))
    }
    public open suspend fun queryCombineMessageDetailByJs(message: ZIMMessageJSONObject): Deferred<ZIMCombineMessageDetailQueriedResult> {
        return toDeferred(__instance.queryCombineMessageDetail(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    public open suspend fun pinMessageByJs(message: ZIMMessageJSONObject, isPinned: Boolean): Deferred<Unit> {
        return toDeferred(__instance.pinMessage(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), isPinned))
    }
    public open suspend fun queryPinnedMessageListByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMPinnedMessageListQueriedResult> {
        return toDeferred(__instance.queryPinnedMessageList(conversationID, conversationType))
    }
    public open suspend fun sendConversationMessageReceiptReadByJs(conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMConversationMessageReceiptReadSentResult> {
        return toDeferred(__instance.sendConversationMessageReceiptRead(conversationID, conversationType))
    }
    public open suspend fun sendMessageReceiptsReadByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageReceiptsReadSentResult> {
        return toDeferred(__instance.sendMessageReceiptsRead(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType))
    }
    public open suspend fun queryMessageReceiptsInfoByJs(messageList: UTSArray<ZIMMessageJSONObject>, conversationID: String, conversationType: ZIMConversationType): Deferred<ZIMMessageReceiptsInfoQueriedResult> {
        return toDeferred(__instance.queryMessageReceiptsInfo(messageList.map(fun(item): ZIMMessage {
            return ZIMMessage(type = item.type, extendedData = item.extendedData, localExtendedData = item.localExtendedData, mentionedUserIDs = item.mentionedUserIDs, isMentionAll = item.isMentionAll, message = item.message, title = item.title, summary = item.summary, messageList = item.messageList, combineID = item.combineID, subType = item.subType, searchedContent = item.searchedContent, messageInfoList = item.messageInfoList, fileLocalPath = item.fileLocalPath, fileDownloadUrl = item.fileDownloadUrl, fileName = item.fileName, fileSize = item.fileSize, fileUID = item.fileUID, thumbnailDownloadUrl = item.thumbnailDownloadUrl, thumbnailLocalPath = item.thumbnailLocalPath, largeImageDownloadUrl = item.largeImageDownloadUrl, largeImageLocalPath = item.largeImageLocalPath, originalImageWidth = item.originalImageWidth, originalImageHeight = item.originalImageHeight, thumbnailWidth = item.thumbnailWidth, thumbnailHeight = item.thumbnailHeight, largeImageWidth = item.largeImageWidth, largeImageHeight = item.largeImageHeight, audioDuration = item.audioDuration, videoDuration = item.videoDuration, videoFirstFrameDownloadUrl = item.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = item.videoFirstFrameLocalPath, videoFirstFrameWidth = item.videoFirstFrameWidth, videoFirstFrameHeight = item.videoFirstFrameHeight, revokeType = item.revokeType, revokeStatus = item.revokeStatus, revokeTimestamp = item.revokeTimestamp, operatedUserID = item.operatedUserID, revokeExtendedData = item.revokeExtendedData, originalMessageType = item.originalMessageType, originalTextMessageContent = item.originalTextMessageContent, event = item.event, operatedUser = item.operatedUser, targetUserList = item.targetUserList, changeInfo = item.changeInfo, localMessageID = item.localMessageID, messageID = item.messageID, senderUserID = item.senderUserID, timestamp = item.timestamp, conversationID = item.conversationID, conversationType = item.conversationType, direction = item.direction, sentStatus = item.sentStatus, orderKey = item.orderKey, messageSeq = item.messageSeq, receiptStatus = item.receiptStatus, reactions = item.reactions, isUserInserted = item.isUserInserted, isServerMessage = item.isServerMessage, isBroadcastMessage = item.isBroadcastMessage, isGroupTargetedMessage = item.isGroupTargetedMessage, editorUserID = item.editorUserID, editedTime = item.editedTime, pinnedUserID = item.pinnedUserID, pinnedTime = item.pinnedTime, rootRepliedCount = item.rootRepliedCount, repliedInfo = item.repliedInfo)
        }
        ), conversationID, conversationType))
    }
    public open suspend fun queryGroupMessageReceiptReadMemberListByJs(message: ZIMMessageJSONObject, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfigJSONObject): Deferred<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return toDeferred(__instance.queryGroupMessageReceiptReadMemberList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), groupID, ZIMGroupMessageReceiptMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun queryGroupMessageReceiptUnreadMemberListByJs(message: ZIMMessageJSONObject, groupID: String, config: ZIMGroupMessageReceiptMemberQueryConfigJSONObject): Deferred<ZIMGroupMessageReceiptMemberListQueriedResult> {
        return toDeferred(__instance.queryGroupMessageReceiptUnreadMemberList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), groupID, ZIMGroupMessageReceiptMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun addMessageReactionByJs(reactionType: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageReactionAddedResult> {
        return toDeferred(__instance.addMessageReaction(reactionType, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    public open suspend fun deleteMessageReactionByJs(reactionType: String, message: ZIMMessageJSONObject): Deferred<ZIMMessageReactionDeletedResult> {
        return toDeferred(__instance.deleteMessageReaction(reactionType, ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo)))
    }
    public open suspend fun queryMessageReactionUserListByJs(message: ZIMMessageJSONObject, config: ZIMMessageReactionUserQueryConfigJSONObject): Deferred<ZIMMessageReactionUserListQueriedResult> {
        return toDeferred(__instance.queryMessageReactionUserList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageReactionUserQueryConfig(reactionType = config.reactionType, count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun queryMessageRepliedListByJs(message: ZIMMessageJSONObject, config: ZIMMessageRepliedListQueryConfigJSONObject): Deferred<ZIMMessageRepliedListQueriedResult> {
        return toDeferred(__instance.queryMessageRepliedList(ZIMMessage(type = message.type, extendedData = message.extendedData, localExtendedData = message.localExtendedData, mentionedUserIDs = message.mentionedUserIDs, isMentionAll = message.isMentionAll, message = message.message, title = message.title, summary = message.summary, messageList = message.messageList, combineID = message.combineID, subType = message.subType, searchedContent = message.searchedContent, messageInfoList = message.messageInfoList, fileLocalPath = message.fileLocalPath, fileDownloadUrl = message.fileDownloadUrl, fileName = message.fileName, fileSize = message.fileSize, fileUID = message.fileUID, thumbnailDownloadUrl = message.thumbnailDownloadUrl, thumbnailLocalPath = message.thumbnailLocalPath, largeImageDownloadUrl = message.largeImageDownloadUrl, largeImageLocalPath = message.largeImageLocalPath, originalImageWidth = message.originalImageWidth, originalImageHeight = message.originalImageHeight, thumbnailWidth = message.thumbnailWidth, thumbnailHeight = message.thumbnailHeight, largeImageWidth = message.largeImageWidth, largeImageHeight = message.largeImageHeight, audioDuration = message.audioDuration, videoDuration = message.videoDuration, videoFirstFrameDownloadUrl = message.videoFirstFrameDownloadUrl, videoFirstFrameLocalPath = message.videoFirstFrameLocalPath, videoFirstFrameWidth = message.videoFirstFrameWidth, videoFirstFrameHeight = message.videoFirstFrameHeight, revokeType = message.revokeType, revokeStatus = message.revokeStatus, revokeTimestamp = message.revokeTimestamp, operatedUserID = message.operatedUserID, revokeExtendedData = message.revokeExtendedData, originalMessageType = message.originalMessageType, originalTextMessageContent = message.originalTextMessageContent, event = message.event, operatedUser = message.operatedUser, targetUserList = message.targetUserList, changeInfo = message.changeInfo, localMessageID = message.localMessageID, messageID = message.messageID, senderUserID = message.senderUserID, timestamp = message.timestamp, conversationID = message.conversationID, conversationType = message.conversationType, direction = message.direction, sentStatus = message.sentStatus, orderKey = message.orderKey, messageSeq = message.messageSeq, receiptStatus = message.receiptStatus, reactions = message.reactions, isUserInserted = message.isUserInserted, isServerMessage = message.isServerMessage, isBroadcastMessage = message.isBroadcastMessage, isGroupTargetedMessage = message.isGroupTargetedMessage, editorUserID = message.editorUserID, editedTime = message.editedTime, pinnedUserID = message.pinnedUserID, pinnedTime = message.pinnedTime, rootRepliedCount = message.rootRepliedCount, repliedInfo = message.repliedInfo), ZIMMessageRepliedListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun createRoomByJs(roomInfo: ZIMRoomInfoJSONObject, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomCreatedResult> {
        return toDeferred(__instance.createRoom(ZIMRoomInfo(roomID = roomInfo.roomID, roomName = roomInfo.roomName), if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    public open suspend fun enterRoomByJs(roomInfo: ZIMRoomInfoJSONObject, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomEnteredResult> {
        return toDeferred(__instance.enterRoom(ZIMRoomInfo(roomID = roomInfo.roomID, roomName = roomInfo.roomName), if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    public open suspend fun switchRoomByJs(fromRoomID: String, toRoomInfo: ZIMRoomInfoJSONObject, isCreateWhenRoomNotExisted: Boolean, config: ZIMRoomAdvancedConfigJSONObject?): Deferred<ZIMRoomSwitchedResult> {
        return toDeferred(__instance.switchRoom(fromRoomID, ZIMRoomInfo(roomID = toRoomInfo.roomID, roomName = toRoomInfo.roomName), isCreateWhenRoomNotExisted, if (config != null) {
            ZIMRoomAdvancedConfig(roomAttributes = config!!.roomAttributes, roomDestroyDelayTime = config!!.roomDestroyDelayTime)
        } else {
            null
        }
        ))
    }
    public open suspend fun joinRoomByJs(roomID: String): Deferred<ZIMRoomJoinedResult> {
        return toDeferred(__instance.joinRoom(roomID))
    }
    public open suspend fun leaveRoomByJs(roomID: String): Deferred<ZIMRoomLeftResult> {
        return toDeferred(__instance.leaveRoom(roomID))
    }
    public open suspend fun leaveAllRoomByJs(): Deferred<ZIMRoomAllLeftResult> {
        return toDeferred(__instance.leaveAllRoom())
    }
    public open suspend fun queryRoomMembersByJs(userIDs: UTSArray<String>, roomID: String): Deferred<ZIMRoomMembersQueriedResult> {
        return toDeferred(__instance.queryRoomMembers(userIDs, roomID))
    }
    public open suspend fun queryRoomMemberListByJs(roomID: String, config: ZIMRoomMemberQueryConfigJSONObject): Deferred<ZIMRoomMemberQueriedResult> {
        return toDeferred(__instance.queryRoomMemberList(roomID, ZIMRoomMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun queryRoomOnlineMemberCountByJs(roomID: String): Deferred<ZIMRoomOnlineMemberCountQueriedResult> {
        return toDeferred(__instance.queryRoomOnlineMemberCount(roomID))
    }
    public open suspend fun setRoomAttributesByJs(roomAttributes: UTSJSONObject, roomID: String, config: ZIMRoomAttributesSetConfigJSONObject): Deferred<ZIMRoomAttributesOperatedResult> {
        return toDeferred(__instance.setRoomAttributes(roomAttributes, roomID, ZIMRoomAttributesSetConfig(isForce = config.isForce, isUpdateOwner = config.isUpdateOwner, isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft)))
    }
    public open suspend fun deleteRoomAttributesByJs(keys: UTSArray<String>, roomID: String, config: ZIMRoomAttributesDeleteConfigJSONObject): Deferred<ZIMRoomAttributesOperatedResult> {
        return toDeferred(__instance.deleteRoomAttributes(keys, roomID, ZIMRoomAttributesDeleteConfig(isForce = config.isForce)))
    }
    public open fun beginRoomAttributesBatchOperationByJs(roomID: String, config: ZIMRoomAttributesBatchOperationConfigJSONObject): Unit {
        return __instance.beginRoomAttributesBatchOperation(roomID, ZIMRoomAttributesBatchOperationConfig(isForce = config.isForce, isUpdateOwner = config.isUpdateOwner, isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft))
    }
    public open suspend fun endRoomAttributesBatchOperationByJs(roomID: String): Deferred<ZIMRoomAttributesBatchOperatedResult> {
        return toDeferred(__instance.endRoomAttributesBatchOperation(roomID))
    }
    public open suspend fun queryRoomAllAttributesByJs(roomID: String): Deferred<ZIMRoomAttributesQueriedResult> {
        return toDeferred(__instance.queryRoomAllAttributes(roomID))
    }
    public open suspend fun setRoomMembersAttributesByJs(attributes: UTSJSONObject, userIDs: UTSArray<String>, roomID: String, config: ZIMRoomMemberAttributesSetConfigJSONObject): Deferred<ZIMRoomMembersAttributesOperatedResult> {
        return toDeferred(__instance.setRoomMembersAttributes(attributes, userIDs, roomID, ZIMRoomMemberAttributesSetConfig(isDeleteAfterOwnerLeft = config.isDeleteAfterOwnerLeft)))
    }
    public open suspend fun queryRoomMembersAttributesByJs(userIDs: UTSArray<String>, roomID: String): Deferred<ZIMRoomMembersAttributesQueriedResult> {
        return toDeferred(__instance.queryRoomMembersAttributes(userIDs, roomID))
    }
    public open suspend fun queryRoomMemberAttributesListByJs(roomID: String, config: ZIMRoomMemberAttributesQueryConfigJSONObject): Deferred<ZIMRoomMemberAttributesListQueriedResult> {
        return toDeferred(__instance.queryRoomMemberAttributesList(roomID, ZIMRoomMemberAttributesQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun createGroupByJs(groupInfo: ZIMGroupInfoJSONObject, userIDs: UTSArray<String>, config: ZIMGroupAdvancedConfigJSONObject?): Deferred<ZIMGroupCreatedResult> {
        return toDeferred(__instance.createGroup(ZIMGroupInfo(groupID = groupInfo.groupID, groupName = groupInfo.groupName, groupAvatarUrl = groupInfo.groupAvatarUrl), userIDs, if (config != null) {
            ZIMGroupAdvancedConfig(groupNotice = config!!.groupNotice, groupAttributes = config!!.groupAttributes, maxMemberCount = config!!.maxMemberCount, joinMode = config!!.joinMode, inviteMode = config!!.inviteMode, beInviteMode = config!!.beInviteMode)
        } else {
            null
        }
        ))
    }
    public open suspend fun joinGroupByJs(groupID: String): Deferred<ZIMGroupJoinedResult> {
        return toDeferred(__instance.joinGroup(groupID))
    }
    public open suspend fun leaveGroupByJs(groupID: String): Deferred<ZIMGroupLeftResult> {
        return toDeferred(__instance.leaveGroup(groupID))
    }
    public open suspend fun dismissGroupByJs(groupID: String): Deferred<ZIMGroupDismissedResult> {
        return toDeferred(__instance.dismissGroup(groupID))
    }
    public open suspend fun queryGroupInfoByJs(groupID: String): Deferred<ZIMGroupInfoQueriedResult> {
        return toDeferred(__instance.queryGroupInfo(groupID))
    }
    public open suspend fun queryGroupListByJs(): Deferred<ZIMGroupListQueriedResult> {
        return toDeferred(__instance.queryGroupList())
    }
    public open suspend fun updateGroupNameByJs(groupName: String, groupID: String): Deferred<ZIMGroupNameUpdatedResult> {
        return toDeferred(__instance.updateGroupName(groupName, groupID))
    }
    public open suspend fun updateGroupAvatarUrlByJs(groupAvatarUrl: String, groupID: String): Deferred<ZIMGroupAvatarUrlUpdatedResult> {
        return toDeferred(__instance.updateGroupAvatarUrl(groupAvatarUrl, groupID))
    }
    public open suspend fun updateGroupNoticeByJs(groupNotice: String, groupID: String): Deferred<ZIMGroupNoticeUpdatedResult> {
        return toDeferred(__instance.updateGroupNotice(groupNotice, groupID))
    }
    public open suspend fun updateGroupAliasByJs(groupAlias: String, groupID: String): Deferred<ZIMGroupAliasUpdatedResult> {
        return toDeferred(__instance.updateGroupAlias(groupAlias, groupID))
    }
    public open suspend fun muteGroupByJs(isMute: Boolean, groupID: String, config: ZIMGroupMuteConfigJSONObject): Deferred<ZIMGroupMutedResult> {
        return toDeferred(__instance.muteGroup(isMute, groupID, ZIMGroupMuteConfig(mode = config.mode, duration = config.duration, roles = config.roles)))
    }
    public open suspend fun setGroupAttributesByJs(groupAttributes: UTSJSONObject, groupID: String): Deferred<ZIMGroupAttributesOperatedResult> {
        return toDeferred(__instance.setGroupAttributes(groupAttributes, groupID))
    }
    public open suspend fun deleteGroupAttributesByJs(keys: UTSArray<String>, groupID: String): Deferred<ZIMGroupAttributesOperatedResult> {
        return toDeferred(__instance.deleteGroupAttributes(keys, groupID))
    }
    public open suspend fun queryGroupAttributesByJs(keys: UTSArray<String>, groupID: String): Deferred<ZIMGroupAttributesQueriedResult> {
        return toDeferred(__instance.queryGroupAttributes(keys, groupID))
    }
    public open suspend fun queryGroupAllAttributesByJs(groupID: String): Deferred<ZIMGroupAttributesQueriedResult> {
        return toDeferred(__instance.queryGroupAllAttributes(groupID))
    }
    public open suspend fun setGroupMemberRoleByJs(role: Number, forUserID: String, groupID: String): Deferred<ZIMGroupMemberRoleUpdatedResult> {
        return toDeferred(__instance.setGroupMemberRole(role, forUserID, groupID))
    }
    public open suspend fun setGroupMemberNicknameByJs(nickname: String, forUserID: String, groupID: String): Deferred<ZIMGroupMemberNicknameUpdatedResult> {
        return toDeferred(__instance.setGroupMemberNickname(nickname, forUserID, groupID))
    }
    public open suspend fun transferGroupOwnerByJs(toUserID: String, groupID: String): Deferred<ZIMGroupOwnerTransferredResult> {
        return toDeferred(__instance.transferGroupOwner(toUserID, groupID))
    }
    public open suspend fun inviteUsersIntoGroupByJs(userIDs: UTSArray<String>, groupID: String): Deferred<ZIMGroupUsersInvitedResult> {
        return toDeferred(__instance.inviteUsersIntoGroup(userIDs, groupID))
    }
    public open suspend fun kickGroupMembersByJs(userIDs: UTSArray<String>, groupID: String): Deferred<ZIMGroupMemberKickedResult> {
        return toDeferred(__instance.kickGroupMembers(userIDs, groupID))
    }
    public open suspend fun queryGroupMemberCountByJs(groupID: String): Deferred<ZIMGroupMemberCountQueriedResult> {
        return toDeferred(__instance.queryGroupMemberCount(groupID))
    }
    public open suspend fun queryGroupMemberInfoByJs(userID: String, groupID: String): Deferred<ZIMGroupMemberInfoQueriedResult> {
        return toDeferred(__instance.queryGroupMemberInfo(userID, groupID))
    }
    public open suspend fun queryGroupMemberListByJs(groupID: String, config: ZIMGroupMemberQueryConfigJSONObject): Deferred<ZIMGroupMemberListQueriedResult> {
        return toDeferred(__instance.queryGroupMemberList(groupID, ZIMGroupMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun muteGroupMembersByJs(isMute: Boolean, userIDs: UTSArray<String>, groupID: String, config: ZIMGroupMemberMuteConfigJSONObject): Deferred<ZIMGroupMembersMutedResult> {
        return toDeferred(__instance.muteGroupMembers(isMute, userIDs, groupID, ZIMGroupMemberMuteConfig(duration = config.duration)))
    }
    public open suspend fun queryGroupMemberMutedListByJs(groupID: String, config: ZIMGroupMemberQueryConfigJSONObject): Deferred<ZIMGroupMemberMutedListQueriedResult> {
        return toDeferred(__instance.queryGroupMemberMutedList(groupID, ZIMGroupMemberQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun updateGroupJoinModeByJs(mode: ZIMGroupJoinMode, groupID: String): Deferred<ZIMGroupJoinModeUpdatedResult> {
        return toDeferred(__instance.updateGroupJoinMode(mode, groupID))
    }
    public open suspend fun updateGroupInviteModeByJs(mode: ZIMGroupInviteMode, groupID: String): Deferred<ZIMGroupInviteModeUpdatedResult> {
        return toDeferred(__instance.updateGroupInviteMode(mode, groupID))
    }
    public open suspend fun updateGroupBeInviteModeByJs(mode: ZIMGroupBeInviteMode, groupID: String): Deferred<ZIMGroupBeInviteModeUpdatedResult> {
        return toDeferred(__instance.updateGroupBeInviteMode(mode, groupID))
    }
    public open suspend fun sendGroupJoinApplicationByJs(groupID: String, config: ZIMGroupJoinApplicationSendConfigJSONObject): Deferred<ZIMGroupJoinApplicationSentResult> {
        return toDeferred(__instance.sendGroupJoinApplication(groupID, ZIMGroupJoinApplicationSendConfig(wording = config.wording, pushConfig = config.pushConfig)))
    }
    public open suspend fun acceptGroupJoinApplicationByJs(userID: String, groupID: String, config: ZIMGroupJoinApplicationAcceptConfigJSONObject): Deferred<ZIMGroupJoinApplicationAcceptedResult> {
        return toDeferred(__instance.acceptGroupJoinApplication(userID, groupID, ZIMGroupJoinApplicationAcceptConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun rejectGroupJoinApplicationByJs(userID: String, groupID: String, config: ZIMGroupJoinApplicationRejectConfigJSONObject): Deferred<ZIMGroupJoinApplicationRejectedResult> {
        return toDeferred(__instance.rejectGroupJoinApplication(userID, groupID, ZIMGroupJoinApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun sendGroupInviteApplicationsByJs(userIDs: UTSArray<String>, groupID: String, config: ZIMGroupInviteApplicationSendConfigJSONObject): Deferred<ZIMGroupInviteApplicationsSentResult> {
        return toDeferred(__instance.sendGroupInviteApplications(userIDs, groupID, ZIMGroupInviteApplicationSendConfig(wording = config.wording, pushConfig = config.pushConfig)))
    }
    public open suspend fun acceptGroupInviteApplicationByJs(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationAcceptConfigJSONObject): Deferred<ZIMGroupInviteApplicationAcceptedResult> {
        return toDeferred(__instance.acceptGroupInviteApplication(inviterUserID, groupID, ZIMGroupInviteApplicationAcceptConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun rejectGroupInviteApplicationByJs(inviterUserID: String, groupID: String, config: ZIMGroupInviteApplicationRejectConfigJSONObject): Deferred<ZIMGroupInviteApplicationRejectedResult> {
        return toDeferred(__instance.rejectGroupInviteApplication(inviterUserID, groupID, ZIMGroupInviteApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun queryGroupApplicationListByJs(config: ZIMGroupApplicationListQueryConfigJSONObject): Deferred<ZIMGroupApplicationListQueriedResult> {
        return toDeferred(__instance.queryGroupApplicationList(ZIMGroupApplicationListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun callInviteByJs(invitees: UTSArray<String>, config: ZIMCallInviteConfigJSONObject): Deferred<ZIMCallInvitationSentResult> {
        return toDeferred(__instance.callInvite(invitees, ZIMCallInviteConfig(mode = config.mode, timeout = config.timeout, extendedData = config.extendedData, enableNotReceivedCheck = config.enableNotReceivedCheck, pushConfig = config.pushConfig)))
    }
    public open suspend fun callCancelByJs(invitees: UTSArray<String>, callID: String, config: ZIMCallCancelConfigJSONObject): Deferred<ZIMCallCancelSentResult> {
        return toDeferred(__instance.callCancel(invitees, callID, ZIMCallCancelConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    public open suspend fun callAcceptByJs(callID: String, config: ZIMCallAcceptConfigJSONObject): Deferred<ZIMCallAcceptanceSentResult> {
        return toDeferred(__instance.callAccept(callID, ZIMCallAcceptConfig(extendedData = config.extendedData)))
    }
    public open suspend fun callRejectByJs(callID: String, config: ZIMCallRejectConfigJSONObject): Deferred<ZIMCallRejectionSentResult> {
        return toDeferred(__instance.callReject(callID, ZIMCallRejectConfig(extendedData = config.extendedData)))
    }
    public open suspend fun callingInviteByJs(invitees: UTSArray<String>, callID: String, config: ZIMCallingInviteConfigJSONObject): Deferred<ZIMCallingInvitationSentResult> {
        return toDeferred(__instance.callingInvite(invitees, callID, ZIMCallingInviteConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun callJoinByJs(callID: String, config: ZIMCallJoinConfigJSONObject): Deferred<ZIMCallJoinSentResult> {
        return toDeferred(__instance.callJoin(callID, ZIMCallJoinConfig(extendedData = config.extendedData)))
    }
    public open suspend fun callQuitByJs(callID: String, config: ZIMCallQuitConfigJSONObject): Deferred<ZIMCallQuitSentResult> {
        return toDeferred(__instance.callQuit(callID, ZIMCallQuitConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    public open suspend fun callEndByJs(callID: String, config: ZIMCallEndConfigJSONObject): Deferred<ZIMCallEndSentResult> {
        return toDeferred(__instance.callEnd(callID, ZIMCallEndConfig(extendedData = config.extendedData, pushConfig = config.pushConfig)))
    }
    public open suspend fun queryCallInvitationListByJs(config: ZIMCallInvitationQueryConfigJSONObject): Deferred<ZIMCallInvitationListQueriedResult> {
        return toDeferred(__instance.queryCallInvitationList(ZIMCallInvitationQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun searchLocalConversationsByJs(config: ZIMConversationSearchConfigJSONObject): Deferred<ZIMConversationsSearchedResult> {
        return toDeferred(__instance.searchLocalConversations(ZIMConversationSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, totalConversationCount = config.totalConversationCount, conversationMessageCount = config.conversationMessageCount, nextFlag = config.nextFlag)))
    }
    public open suspend fun searchLocalMessagesByJs(conversationID: String, conversationType: ZIMConversationType, config: ZIMMessageSearchConfigJSONObject): Deferred<ZIMMessagesSearchedResult> {
        return toDeferred(__instance.searchLocalMessages(conversationID, conversationType, ZIMMessageSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, order = config.order, count = config.count, nextMessage = config.nextMessage)))
    }
    public open suspend fun searchGlobalLocalMessagesByJs(config: ZIMMessageSearchConfigJSONObject): Deferred<ZIMMessagesGlobalSearchedResult> {
        return toDeferred(__instance.searchGlobalLocalMessages(ZIMMessageSearchConfig(keywords = config.keywords, senderUserIDs = config.senderUserIDs, messageTypes = config.messageTypes, subMessageTypes = config.subMessageTypes, startTime = config.startTime, endTime = config.endTime, order = config.order, count = config.count, nextMessage = config.nextMessage)))
    }
    public open suspend fun searchLocalGroupsByJs(config: ZIMGroupSearchConfigJSONObject): Deferred<ZIMGroupsSearchedResult> {
        return toDeferred(__instance.searchLocalGroups(ZIMGroupSearchConfig(keywords = config.keywords, isAlsoMatchGroupMemberUserName = config.isAlsoMatchGroupMemberUserName, isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname, count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun searchLocalGroupMembersByJs(groupID: String, config: ZIMGroupMemberSearchConfigJSONObject): Deferred<ZIMGroupMembersSearchedResult> {
        return toDeferred(__instance.searchLocalGroupMembers(groupID, ZIMGroupMemberSearchConfig(keywords = config.keywords, isAlsoMatchGroupMemberNickname = config.isAlsoMatchGroupMemberNickname, count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun searchLocalFriendsByJs(config: ZIMFriendSearchConfigJSONObject): Deferred<ZIMFriendsSearchedResult> {
        return toDeferred(__instance.searchLocalFriends(ZIMFriendSearchConfig(keywords = config.keywords, isAlsoMatchFriendAlias = config.isAlsoMatchFriendAlias, count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun addFriendByJs(userID: String, config: ZIMFriendAddConfigJSONObject): Deferred<ZIMFriendAddedResult> {
        return toDeferred(__instance.addFriend(userID, ZIMFriendAddConfig(wording = config.wording, friendAlias = config.friendAlias, friendAttributes = config.friendAttributes)))
    }
    public open suspend fun deleteFriendsByJs(userIDs: UTSArray<String>, config: ZIMFriendDeleteConfigJSONObject): Deferred<ZIMFriendsDeletedResult> {
        return toDeferred(__instance.deleteFriends(userIDs, ZIMFriendDeleteConfig(type = config.type)))
    }
    public open suspend fun checkFriendsRelationByJs(userIDs: UTSArray<String>, config: ZIMFriendRelationCheckConfigJSONObject): Deferred<ZIMFriendsRelationCheckedResult> {
        return toDeferred(__instance.checkFriendsRelation(userIDs, ZIMFriendRelationCheckConfig(type = config.type)))
    }
    public open suspend fun updateFriendAliasByJs(friendAlias: String, userID: String): Deferred<ZIMFriendAliasUpdatedResult> {
        return toDeferred(__instance.updateFriendAlias(friendAlias, userID))
    }
    public open suspend fun updateFriendAttributesByJs(friendAttributes: UTSJSONObject, userID: String): Deferred<ZIMFriendAttributesUpdatedResult> {
        return toDeferred(__instance.updateFriendAttributes(friendAttributes, userID))
    }
    public open suspend fun queryFriendsInfoByJs(userIDs: UTSArray<String>): Deferred<ZIMFriendsInfoQueriedResult> {
        return toDeferred(__instance.queryFriendsInfo(userIDs))
    }
    public open suspend fun queryFriendListByJs(config: ZIMFriendListQueryConfigJSONObject): Deferred<ZIMFriendListQueriedResult> {
        return toDeferred(__instance.queryFriendList(ZIMFriendListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun sendFriendApplicationByJs(userID: String, config: ZIMFriendApplicationSendConfigJSONObject): Deferred<ZIMFriendApplicationSentResult> {
        return toDeferred(__instance.sendFriendApplication(userID, ZIMFriendApplicationSendConfig(wording = config.wording, friendAlias = config.friendAlias, friendAttributes = config.friendAttributes, pushConfig = config.pushConfig)))
    }
    public open suspend fun acceptFriendApplicationByJs(userID: String, config: ZIMFriendApplicationAcceptConfigJSONObject): Deferred<ZIMFriendApplicationAcceptedResult> {
        return toDeferred(__instance.acceptFriendApplication(userID, ZIMFriendApplicationAcceptConfig(friendAlias = config.friendAlias, friendAttributes = config.friendAttributes, pushConfig = config.pushConfig)))
    }
    public open suspend fun rejectFriendApplicationByJs(userID: String, config: ZIMFriendApplicationRejectConfigJSONObject): Deferred<ZIMFriendApplicationRejectedResult> {
        return toDeferred(__instance.rejectFriendApplication(userID, ZIMFriendApplicationRejectConfig(pushConfig = config.pushConfig)))
    }
    public open suspend fun queryFriendApplicationListByJs(config: ZIMFriendApplicationListQueryConfigJSONObject): Deferred<ZIMFriendApplicationListQueriedResult> {
        return toDeferred(__instance.queryFriendApplicationList(ZIMFriendApplicationListQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open suspend fun addUsersToBlacklistByJs(userIDs: UTSArray<String>): Deferred<ZIMBlacklistUsersAddedResult> {
        return toDeferred(__instance.addUsersToBlacklist(userIDs))
    }
    public open suspend fun removeUsersFromBlacklistByJs(userIDs: UTSArray<String>): Deferred<ZIMBlacklistUsersRemovedResult> {
        return toDeferred(__instance.removeUsersFromBlacklist(userIDs))
    }
    public open suspend fun checkUserIsInBlacklistByJs(userID: String): Deferred<ZIMBlacklistCheckedResult> {
        return toDeferred(__instance.checkUserIsInBlacklist(userID))
    }
    public open suspend fun queryBlacklistByJs(config: ZIMBlacklistQueryConfigJSONObject): Deferred<ZIMBlacklistQueriedResult> {
        return toDeferred(__instance.queryBlacklist(ZIMBlacklistQueryConfig(count = config.count, nextFlag = config.nextFlag)))
    }
    public open fun onErrorByJs(callback: UTSCallback?): Unit {
        return __instance.onError(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(error: ZIMError){
                    callback(error)
                }
                callback.fnJS
            }
             as (error: ZIMError) -> Unit
        }
        )
    }
    public open fun onConnectionStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onConnectionStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConnectionStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConnectionStateChangedResult) -> Unit
        }
        )
    }
    public open fun onTokenWillExpireByJs(callback: UTSCallback?): Unit {
        return __instance.onTokenWillExpire(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfTokenWillExpireResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfTokenWillExpireResult) -> Unit
        }
        )
    }
    public open fun onUserInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onUserInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserInfoUpdatedResult) -> Unit
        }
        )
    }
    public open fun onUserStatusUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onUserStatusUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserStatusUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserStatusUpdatedResult) -> Unit
        }
        )
    }
    public open fun onUserRuleUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onUserRuleUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfUserRuleUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfUserRuleUpdatedResult) -> Unit
        }
        )
    }
    public open fun onConversationsAllDeletedByJs(callback: UTSCallback?): Unit {
        return __instance.onConversationsAllDeleted(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationsAllDeletedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationsAllDeletedResult) -> Unit
        }
        )
    }
    public open fun onConversationChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onConversationChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationChangedResult) -> Unit
        }
        )
    }
    public open fun onConversationSyncStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onConversationSyncStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationSyncStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationSyncStateChangedResult) -> Unit
        }
        )
    }
    public open fun onConversationTotalUnreadMessageCountUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onConversationTotalUnreadMessageCountUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationTotalUnreadMessageCountUpdatedResult) -> Unit
        }
        )
    }
    public open fun onConversationMessageReceiptChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onConversationMessageReceiptChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReceiptChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReceiptChangedResult) -> Unit
        }
        )
    }
    public open fun onMessageRevokeReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageRevokeReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRevokeReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRevokeReceivedResult) -> Unit
        }
        )
    }
    public open fun onMessageReceiptChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageReceiptChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReceiptChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReceiptChangedResult) -> Unit
        }
        )
    }
    public open fun onMessageReactionsChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageReactionsChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageReactionsChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageReactionsChangedResult) -> Unit
        }
        )
    }
    public open fun onMessageRepliedCountChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageRepliedCountChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRepliedCountChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRepliedCountChangedResult) -> Unit
        }
        )
    }
    public open fun onMessageRepliedInfoChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageRepliedInfoChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageRepliedInfoChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageRepliedInfoChangedResult) -> Unit
        }
        )
    }
    public open fun onMessagePinStatusChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessagePinStatusChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessagePinStatusChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessagePinStatusChangedResult) -> Unit
        }
        )
    }
    public open fun onMessageDeletedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageDeleted(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageDeletedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageDeletedResult) -> Unit
        }
        )
    }
    public open fun onMessageEditedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageEdited(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageEditedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageEditedResult) -> Unit
        }
        )
    }
    public open fun onMessageSentStatusChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onMessageSentStatusChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfMessageSentStatusChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfMessageSentStatusChangedResult) -> Unit
        }
        )
    }
    public open fun onBroadcastMessageReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onBroadcastMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfBroadcastMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfBroadcastMessageReceivedResult) -> Unit
        }
        )
    }
    public open fun onPeerMessageReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onPeerMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    public open fun onGroupMessageReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    public open fun onRoomMessageReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomMessageReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfConversationMessageReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfConversationMessageReceivedResult) -> Unit
        }
        )
    }
    public open fun onRoomStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomStateChangedResult) -> Unit
        }
        )
    }
    public open fun onRoomMemberJoinedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomMemberJoined(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMemberChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMemberChangedResult) -> Unit
        }
        )
    }
    public open fun onRoomMemberLeftByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomMemberLeft(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMemberChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMemberChangedResult) -> Unit
        }
        )
    }
    public open fun onRoomAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit
        }
        )
    }
    public open fun onRoomAttributesBatchUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomAttributesBatchUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomAttributesUpdatedResult) -> Unit
        }
        )
    }
    public open fun onRoomMemberAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onRoomMemberAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfRoomMembersAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfRoomMembersAttributesUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupStateChangedResult) -> Unit
        }
        )
    }
    public open fun onGroupNameUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupNameUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupNameUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupNameUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupAvatarUrlUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupAvatarUrlUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAvatarUrlUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAvatarUrlUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupNoticeUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupNoticeUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupNoticeUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupNoticeUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupAliasUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupAliasUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAliasUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAliasUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupAttributesUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupAttributesUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupAttributesUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupAttributesUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupMutedInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupMutedInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMutedInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMutedInfoUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupVerifyInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupVerifyInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupVerifyInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupVerifyInfoUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupApplicationListChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupApplicationListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupApplicationListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupApplicationListChangedResult) -> Unit
        }
        )
    }
    public open fun onGroupApplicationUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupApplicationUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupApplicationUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupApplicationUpdatedResult) -> Unit
        }
        )
    }
    public open fun onGroupMemberStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupMemberStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMemberStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMemberStateChangedResult) -> Unit
        }
        )
    }
    public open fun onGroupMemberInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onGroupMemberInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfGroupMemberInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfGroupMemberInfoUpdatedResult) -> Unit
        }
        )
    }
    public open fun onCallInvitationCreatedByJs(callback: UTSCallback?): Unit {
        return __instance.onCallInvitationCreated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationCreatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationCreatedResult) -> Unit
        }
        )
    }
    public open fun onCallInvitationReceivedByJs(callback: UTSCallback?): Unit {
        return __instance.onCallInvitationReceived(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationReceivedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationReceivedResult) -> Unit
        }
        )
    }
    public open fun onCallInvitationCancelledByJs(callback: UTSCallback?): Unit {
        return __instance.onCallInvitationCancelled(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationCancelledResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationCancelledResult) -> Unit
        }
        )
    }
    public open fun onCallInvitationTimeoutByJs(callback: UTSCallback?): Unit {
        return __instance.onCallInvitationTimeout(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationTimeoutResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationTimeoutResult) -> Unit
        }
        )
    }
    public open fun onCallInvitationEndedByJs(callback: UTSCallback?): Unit {
        return __instance.onCallInvitationEnded(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallInvitationEndedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallInvitationEndedResult) -> Unit
        }
        )
    }
    public open fun onCallUserStateChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onCallUserStateChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfCallUserStateChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfCallUserStateChangedResult) -> Unit
        }
        )
    }
    public open fun onBlacklistChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onBlacklistChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfBlacklistChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfBlacklistChangedResult) -> Unit
        }
        )
    }
    public open fun onFriendListChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onFriendListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendListChangedResult) -> Unit
        }
        )
    }
    public open fun onFriendInfoUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onFriendInfoUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendInfoUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendInfoUpdatedResult) -> Unit
        }
        )
    }
    public open fun onFriendApplicationListChangedByJs(callback: UTSCallback?): Unit {
        return __instance.onFriendApplicationListChanged(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendApplicationListChangedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendApplicationListChangedResult) -> Unit
        }
        )
    }
    public open fun onFriendApplicationUpdatedByJs(callback: UTSCallback?): Unit {
        return __instance.onFriendApplicationUpdated(if (callback == null) {
            null
        } else {
            if (callback.fnJS != null) {
                callback.fnJS
            } else {
                callback.fnJS = fun(data: ZIMEventOfFriendApplicationUpdatedResult){
                    callback(data)
                }
                callback.fnJS
            }
             as (data: ZIMEventOfFriendApplicationUpdatedResult) -> Unit
        }
        )
    }
}
