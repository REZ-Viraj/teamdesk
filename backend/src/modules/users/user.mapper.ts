
import { OrganizationMember, User } from '@prisma/client';
import { UserDto } from './dto/user.dto';

type MembershipWithUser = OrganizationMember & {
    user: Pick<User, 'id' | 'email' | 'fullName' | 'isActive'>;
};

export function mapUserToDto(
    membership: MembershipWithUser,
): UserDto {
    return {
        id: membership.user.id,
        email: membership.user.email,
        fullName: membership.user.fullName,
        role: membership.role,
        isActive: membership.user.isActive,
        joinedAt: membership.createdAt,
    };
}
