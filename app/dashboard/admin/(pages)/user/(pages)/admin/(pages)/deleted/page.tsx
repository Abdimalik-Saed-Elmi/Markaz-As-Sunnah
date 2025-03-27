import React from 'react'
import List from './_component/List'
import { checkUserAccess } from '@/lib/roleRedirect';

const DeletedUserPage =async () => {
   await checkUserAccess(["superAdmin"]);
  return (
    <List />
  )
}

export default DeletedUserPage
