package com.itxinfei.xfwl.service.impl;

import com.itxinfei.xfwl.DTO.MemberDTO;
import com.itxinfei.xfwl.component.MemberIdentityResolver;
import com.itxinfei.xfwl.service.IMemberService;
import org.springframework.stereotype.Service;

@Service
public class MemberServiceImpl implements IMemberService {

    private final MemberIdentityResolver memberIdentityResolver;

    public MemberServiceImpl(MemberIdentityResolver memberIdentityResolver) {
        this.memberIdentityResolver = memberIdentityResolver;
    }

    @Override
    public MemberDTO currentMember() {
        return memberIdentityResolver.requireCurrentMember();
    }
}
