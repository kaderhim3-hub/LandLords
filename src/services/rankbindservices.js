import {
    RANKBINDS,
    ROBLOX_GROUP_ID
} from '../config/rankbinds.js';

export async function updateRankbind(member, robloxUserId) {
    try {
        const response = await fetch(
            `https://groups.roblox.com/v1/users/${robloxUserId}/groups/roles`
        );

        if (!response.ok) {
            throw new Error(`Roblox API error: ${response.status}`);
        }

        const data = await response.json();

        const group = data.data.find(
            item => String(item.group.id) === String(ROBLOX_GROUP_ID)
        );

        if (!group) {
            throw new Error('User is not in the configured Roblox group.');
        }

        const rank = group.role.rank;
        const discordRoleId = RANKBINDS[rank];

        if (!discordRoleId) {
            throw new Error(`No rankbind configured for Roblox rank ${rank}.`);
        }

        // Remove previously bound rank roles.
        const oldRoleIds = Object.values(RANKBINDS);

        for (const roleId of oldRoleIds) {
            if (member.roles.cache.has(roleId)) {
                await member.roles.remove(roleId);
            }
        }

        // Give the matching Discord role.
        await member.roles.add(discordRoleId);

        return {
            success: true,
            rank,
            robloxRankName: group.role.name,
            discordRoleId
        };

    } catch (error) {
        console.error('Rankbind update failed:', error);
        throw error;
    }
}
