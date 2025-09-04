import { gql } from '@apollo/client'

export const GET_POSTS = gql`
  query GetPosts($limit: Int!, $offset: Int!) {
    postsCollection(
      first: $limit
      offset: $offset
      orderBy: { published_at: DescNullsLast }
    ) {
      edges {
        node {
          id
          title
          excerpt
          author_name
          published_at
        }
      }
    }
  }
`

export const GET_POST_BY_ID = gql`
  query GetPostById($id: UUID!) {
    postsCollection(filter: { id: { eq: $id } }) {
      edges {
        node {
          id
          title
          body
          excerpt
          author_name
          published_at
          created_at
          updated_at
        }
      }
    }
  }
`

export const CREATE_POST = gql`
  mutation CreatePost(
    $title: String!
    $body: String!
    $excerpt: String
    $author_id: UUID!
    $author_name: String!
  ) {
    insertIntopostsCollection(
      objects: [{
        title: $title
        body: $body
        excerpt: $excerpt
        author_id: $author_id
        author_name: $author_name
      }]
    ) {
      records {
        id
        title
        excerpt
        author_name
        published_at
      }
    }
  }
`