package com.itxinfei.xfwl.service.impl;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.xfwl.entity.AddressBook;
import com.itxinfei.xfwl.mapper.AddressBookMapper;
import com.itxinfei.xfwl.service.IAddressBookService;
import org.springframework.stereotype.Service;

/**
 * 地址簿服务类实现
 */
@Service
public class AddressBookServiceImpl extends ServiceImpl<AddressBookMapper, AddressBook> implements IAddressBookService {

}